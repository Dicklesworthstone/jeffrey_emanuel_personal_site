import { afterEach, describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ConsultingIntakeForm from "@/components/consulting-intake-form";

function fillAndSubmit(button: string) {
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Pat Example" } });
  fireEvent.change(screen.getByLabelText("Work email"), { target: { value: "pat@example.com" } });
  fireEvent.change(screen.getByLabelText("What are you trying to accomplish?"), { target: { value: "Read our filings" } });
  fireEvent.click(screen.getByRole("button", { name: button }));
}

afterEach(() => vi.unstubAllGlobals());

describe("ConsultingIntakeForm sending directly", () => {
  test("confirms only after the server has sent the inquiry", async () => {
    const send = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", send);
    render(<ConsultingIntakeForm sendsDirectly />);
    fillAndSubmit("Send inquiry");

    await waitFor(() => expect(screen.getByRole("heading", { name: "Your message is on its way" })).toHaveFocus());
    expect(screen.getByText("pat@example.com")).toBeInTheDocument();
    expect(send.mock.calls[0][0]).toBe("/api/consulting");
    expect(JSON.parse(send.mock.calls[0][1].body)).toMatchObject({ name: "Pat Example", message: "Read our filings" });
  });

  test("keeps the message and offers other ways to send it when that fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<ConsultingIntakeForm sendsDirectly />);
    fillAndSubmit("Send inquiry");

    await waitFor(() => expect(screen.getByRole("heading", { name: /didn't send/ })).toHaveFocus());
    expect(screen.getByText(/Read our filings/)).toBeInTheDocument();

    // Buttons, not links: click tracking records a link's address, and this one holds the message.
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    fireEvent.click(screen.getByRole("button", { name: /open in gmail/i }));
    expect(open).toHaveBeenCalledWith(expect.stringContaining("Read%20our%20filings"), "_blank", expect.any(String));
    open.mockRestore();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Go back and try again" }));
    expect(screen.getByLabelText("Name")).toHaveValue("Pat Example");
    await waitFor(() => expect(screen.getByLabelText("Name")).toHaveFocus());
  });
});

describe("ConsultingIntakeForm without a mail key", () => {
  test("says up front that the visitor's email app does the sending", () => {
    render(<ConsultingIntakeForm sendsDirectly={false} />);
    expect(screen.getByRole("button", { name: "Continue in your email app" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send inquiry" })).not.toBeInTheDocument();
  });
});
