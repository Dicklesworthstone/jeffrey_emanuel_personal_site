import { test, expect, type Page } from "@playwright/test";
import { waitForHydration } from "./support/page-ready";

/**
 * Light/dark theme regression coverage.
 *
 * The first light-mode release resolved the theme from the OS preference and
 * bound every `dark:` utility to a media query, so light-OS visitors landed on
 * a broken light surface they never asked for. These tests pin the contract:
 * dark by default for everyone, light only by explicit choice, and the choice
 * (not the OS) drives the document class, the meta theme-color and the
 * rendered surface colours.
 */

const DARK_CANVAS = "rgb(10, 10, 13)";
const LIGHT_CANVAS = "rgb(247, 247, 249)";

async function readTheme(page: Page) {
  return page.evaluate(() => ({
    html: document.documentElement.className,
    bodyBg: getComputedStyle(document.body).backgroundColor,
    themeColor: document.querySelector('meta[name="theme-color"]')?.getAttribute("content") ?? null,
    stored: (() => {
      try {
        return localStorage.getItem("theme");
      } catch {
        return null;
      }
    })(),
  }));
}

test.describe("theme", () => {
  test("defaults to dark even when the OS prefers light", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const theme = await readTheme(page);
    expect(theme.html).toContain("dark");
    expect(theme.html).not.toContain("light");
    expect(theme.bodyBg).toBe(DARK_CANVAS);
    expect(theme.themeColor).toBe("#0a0a0d");
    expect(theme.stored).toBeNull();
  });

  test("an explicit light choice wins over an OS that prefers dark", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.addInitScript(() => localStorage.setItem("theme", "light"));
    await page.goto("/");
    const theme = await readTheme(page);
    expect(theme.html).toContain("light");
    expect(theme.html).not.toContain("dark");
    expect(theme.bodyBg).toBe(LIGHT_CANVAS);
    expect(theme.themeColor).toBe("#f7f7f9");
  });

  test("the header toggle flips the theme, persists it, and survives reload", async ({ page }) => {
    // An icon button in the desktop header, a "Dark mode" switch in the phone menu.
    const headerToggle = (current: "dark" | "light") =>
      page
        .getByRole("button", { name: current === "dark" ? /switch to light mode/i : /switch to dark mode/i })
        .or(page.getByRole("switch", { name: "Dark mode", checked: current === "dark" }))
        .first();
    const openMenuOnPhones = async () => {
      await waitForHydration(page);
      const menuButton = page.getByRole("button", { name: "Open navigation menu" });
      if (await menuButton.isVisible()) await menuButton.click();
    };

    await page.goto("/");
    await openMenuOnPhones();
    await expect(headerToggle("dark")).toBeVisible();
    await headerToggle("dark").click();

    let theme = await readTheme(page);
    expect(theme.html).toContain("light");
    expect(theme.bodyBg).toBe(LIGHT_CANVAS);
    expect(theme.stored).toBe("light");
    await expect(headerToggle("light")).toBeVisible();

    await page.reload();
    theme = await readTheme(page);
    expect(theme.html).toContain("light");
    expect(theme.bodyBg).toBe(LIGHT_CANVAS);

    await openMenuOnPhones();
    await headerToggle("light").click();
    theme = await readTheme(page);
    expect(theme.html).toContain("dark");
    expect(theme.bodyBg).toBe(DARK_CANVAS);
    expect(theme.stored).toBe("dark");
  });

  test("the T shortcut toggles the theme but not while typing", async ({ page }) => {
    await page.goto("/");
    // The shortcut listener exists only after hydration.
    await waitForHydration(page);
    await page.keyboard.press("t");
    await expect.poll(async () => (await readTheme(page)).html).toContain("light");

    // Typing into the command palette must not flip the theme.
    await page.keyboard.press("/");
    const input = page.getByRole("dialog", { name: /command palette/i }).getByRole("combobox").or(
      page.getByLabel("Search commands")
    );
    await expect(input.first()).toBeFocused();
    await page.keyboard.type("theme toggle test");
    expect((await readTheme(page)).html).toContain("light");
    await page.keyboard.press("Escape");
    // Shortcuts stay suspended until the palette has fully closed and released focus.
    await expect(page.getByRole("dialog", { name: /command palette/i })).toBeHidden();

    await page.keyboard.press("t");
    await expect.poll(async () => (await readTheme(page)).html).toContain("dark");
  });

  test("the hero follows the theme like every other section", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("theme", "light"));
    await page.goto("/");
    const heroBg = await page.evaluate(() => {
      const hero = document.querySelector("section[data-section]");
      return hero ? getComputedStyle(hero).backgroundColor : null;
    });
    expect(heroBg).toBe(LIGHT_CANVAS);
  });

  test("a client-side navigation paints the new route without a scroll", async ({ page }) => {
    // Regression: the framer-driven <main> transition once left /projects at
    // opacity 0 after a nav click until the user scrolled.
    await page.goto("/");
    await page.getByRole("link", { name: "Projects", exact: true }).first().click();
    await page.waitForURL("**/projects");
    await expect.poll(async () => page.evaluate(() => getComputedStyle(document.querySelector("main")!).opacity), { timeout: 3000 }).toBe("1");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
