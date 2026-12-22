import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import SiteHeader from "../site-header";
import { ThemeProvider } from "../theme-provider";

// Mock next/navigation
const navigation = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
}));

describe("SiteHeader", () => {
  it("closes the mobile menu when the page changes without a tap on a link", async () => {
    const header = () => (
      <ThemeProvider>
        <SiteHeader />
      </ThemeProvider>
    );
    const { rerender } = render(header());
    fireEvent.click(screen.getByLabelText(/Open navigation menu/i));
    expect(screen.getByText("Get in touch")).toBeInTheDocument();

    // What the browser's Back button does
    navigation.pathname = "/projects";
    rerender(header());
    navigation.pathname = "/";

    await waitFor(() => {
      expect(screen.queryByText("Get in touch")).not.toBeInTheDocument();
    });
  });

  it("closes mobile menu when search is clicked", async () => {
    const onOpenCommandPalette = vi.fn();
    render(
      <ThemeProvider>
        <SiteHeader onOpenCommandPalette={onOpenCommandPalette} />
      </ThemeProvider>
    );

    // 1. Open mobile menu
    const menuToggle = screen.getByLabelText(/Open navigation menu/i);
    fireEvent.click(menuToggle);

    // Verify menu is open (check for a menu item)
    expect(screen.getByText("Get in touch")).toBeInTheDocument();

    // 2. Click mobile search button
    // There are two search buttons; the bar's is named just "Search".
    const mobileSearchBtn = screen.getByRole("button", { name: "Search the site" });
    fireEvent.click(mobileSearchBtn);

    // 3. Verify callback called
    expect(onOpenCommandPalette).toHaveBeenCalled();

    // 4. Verify menu is closed
    await waitFor(() => {
      expect(screen.queryByText("Get in touch")).not.toBeInTheDocument();
    });
  });
});
