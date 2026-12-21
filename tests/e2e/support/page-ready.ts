import { expect, type Page } from "@playwright/test";

/**
 * React streams late Suspense boundaries into hidden <div id="S:n"> containers
 * and moves them into place once revealed. Until then the page can briefly hold
 * two copies of that content: under load the gate saw two #tldr-hero sections
 * and two h1s on /about, which broke strict-mode locators and focus checks.
 */
export async function waitForStreamedContent(page: Page) {
  await page.waitForFunction(() => !document.querySelector('div[hidden][id^="S:"]'));
}

/**
 * React has hydrated once the header's theme toggle trades its server-rendered
 * "Switch color theme" label for "Switch to dark/light mode". Phones keep that
 * toggle in the DOM but not on screen (theirs is in the menu), so hidden counts.
 */
export async function waitForHydration(page: Page) {
  await expect(
    page.getByRole("button", { name: /switch to (dark|light) mode/i, includeHidden: true }).first()
  ).toBeAttached();
}
