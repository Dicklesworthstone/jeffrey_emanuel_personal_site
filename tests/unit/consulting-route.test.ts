import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { POST } from "@/app/api/consulting/route";
import { siteConfig } from "@/lib/site-config";

const inquiry = {
  name: "Pat Example",
  email: "pat@example.com",
  company: "Example Capital",
  role: "",
  help: ["Workflow and automation"],
  timeline: "Within 1 month",
  budget: "",
  message: "We want agents to read our filings.",
};

const post = (body: unknown) =>
  POST(new Request("http://localhost/api/consulting", { method: "POST", body: JSON.stringify(body) }));

const resend = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", resend);
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("INQUIRY_FROM_EMAIL", "Site <site@example.com>");
  resend.mockReset().mockResolvedValue(new Response("{}", { status: 200 }));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const sentEmail = () => JSON.parse(resend.mock.calls[0][1].body);

describe("POST /api/consulting", () => {
  test("emails the inquiry to the site owner, with replies going to the sender", async () => {
    expect((await post(inquiry)).status).toBe(200);

    const [url, request] = resend.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(request.headers.Authorization).toBe("Bearer test-key");
    expect(sentEmail()).toMatchObject({
      from: "Site <site@example.com>",
      to: [siteConfig.email],
      reply_to: "pat@example.com",
      subject: "Consulting inquiry from Pat Example at Example Capital",
    });
    expect(sentEmail().text).toContain("We want agents to read our filings.");
    expect(sentEmail().text).toContain("Timeline: Within 1 month");
    expect(sentEmail().text).not.toContain("Budget");
  });

  test("answers 503 without a key, so the form can hand off to a mail app", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await post(inquiry)).status).toBe(503);
    expect(resend).not.toHaveBeenCalled();
  });

  test("rejects an incomplete inquiry", async () => {
    expect((await post({ ...inquiry, email: "nope" })).status).toBe(422);
    expect((await post("not an object")).status).toBe(422);
    expect(resend).not.toHaveBeenCalled();
  });

  test("labels a honeypot hit instead of dropping it", async () => {
    expect((await post({ ...inquiry, website: "https://spam.example" })).status).toBe(200);
    expect(sentEmail().subject).toMatch(/^\[possible spam\] /);
  });

  test("stops one address after five inquiries in ten minutes, and no one else", async () => {
    vi.useFakeTimers();
    const postFrom = (ip: string, body: unknown = inquiry) =>
      POST(
        new Request("http://localhost/api/consulting", {
          method: "POST",
          headers: { "x-forwarded-for": `${ip}, 10.0.0.1` },
          body: JSON.stringify(body),
        })
      );
    try {
      // A rejected form doesn't use up a try.
      expect((await postFrom("203.0.113.7", { ...inquiry, email: "nope" })).status).toBe(422);
      for (let i = 0; i < 5; i++) expect((await postFrom("203.0.113.7")).status).toBe(200);

      const refused = await postFrom("203.0.113.7");
      expect(refused.status).toBe(429);
      expect(await refused.json()).toEqual({ error: "too_many" });
      expect(resend).toHaveBeenCalledTimes(5);
      expect((await postFrom("203.0.113.8")).status).toBe(200);

      vi.advanceTimersByTime(10 * 60_000 + 1);
      expect((await postFrom("203.0.113.7")).status).toBe(200);
    } finally {
      vi.useRealTimers();
    }
  });

  test("never reports success when the email did not go out", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    resend.mockResolvedValueOnce(new Response("{}", { status: 403 }));
    expect((await post(inquiry)).status).toBe(502);
    resend.mockRejectedValueOnce(new Error("offline"));
    expect((await post(inquiry)).status).toBe(502);
  });
});
