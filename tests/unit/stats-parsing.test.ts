import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { parseStatValue } from "@/components/stats-grid";
import { fetchGitHubStats } from "@/lib/github-stats";

describe("fetchGitHubStats", () => {
  type Page = { status?: number; body: unknown };

  /** Answer the user request, then the search pages in order. */
  function answerWith(publicRepos: number, pages: Page[]) {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("/users/")) return Response.json({ public_repos: publicRepos });
        const { status = 200, body } = pages[Number(new URL(url).searchParams.get("page")) - 1];
        return Response.json(body, { status });
      })
    );
  }

  beforeEach(() => {
    vi.stubEnv("GITHUB_TOKEN", "test");
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("adds up the stars on every page, without forks", async () => {
    answerWith(150, [
      { body: { items: [{ stargazers_count: 900 }, { stargazers_count: 50, fork: true }] } },
      { body: { items: [{ stargazers_count: 25 }] } },
    ]);
    expect(await fetchGitHubStats()).toEqual({ totalStars: 925 });
  });

  // The homepage falls back to its recorded count on null. It used to get the
  // partial sum instead, and would have shown "0+" stars during a rate limit.
  it.each<[string, Page[]]>([
    ["the first page is refused", [{ status: 403, body: {} }]],
    ["a later page is refused", [{ body: { items: [{ stargazers_count: 900 }] } }, { status: 403, body: {} }]],
    ["GitHub says the results are incomplete", [{ body: { incomplete_results: true, items: [{ stargazers_count: 3 }] } }]],
  ])("gives no total when %s", async (_, pages) => {
    answerWith(150, pages);
    expect(await fetchGitHubStats()).toBeNull();
  });
});

describe("parseStatValue", () => {
  it("parses simple numbers", () => {
    expect(parseStatValue("100")).toEqual({
      number: 100,
      prefix: "",
      suffix: "",
      isAnimatable: true,
    });
  });

  it("parses numbers with suffixes (K)", () => {
    expect(parseStatValue("10K")).toEqual({
      number: 10,
      prefix: "",
      suffix: "K",
      isAnimatable: true,
    });
  });

  it("parses numbers with decimal points and suffixes (M)", () => {
    expect(parseStatValue("1.5M")).toEqual({
      number: 1.5,
      prefix: "",
      suffix: "M",
      isAnimatable: true,
    });
  });

  it("parses numbers with plus sign", () => {
    expect(parseStatValue("50+")).toEqual({
      number: 50,
      prefix: "",
      suffix: "+",
      isAnimatable: true,
    });
  });

  it("parses numbers with suffix and plus sign", () => {
    expect(parseStatValue("100K+")).toEqual({
      number: 100,
      prefix: "",
      suffix: "K+",
      isAnimatable: true,
    });
  });

  it("parses numbers with commas", () => {
    expect(parseStatValue("1,234")).toEqual({
      number: 1234,
      prefix: "",
      suffix: "",
      isAnimatable: true,
    });
  });

  it("handles non-animatable strings gracefully", () => {
    expect(parseStatValue("~100")).toEqual({
      number: 0,
      prefix: "",
      suffix: "~100",
      isAnimatable: false,
    });
    expect(parseStatValue("TBD")).toEqual({
      number: 0,
      prefix: "",
      suffix: "TBD",
      isAnimatable: false,
    });
  });
});