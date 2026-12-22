import { test, expect, type Page } from "@playwright/test";
import { waitForHydration } from "./support/page-ready";

/**
 * E2E Tests for the Projects Page
 *
 * These tests verify the core functionality, filtering, and UX
 * of the /projects page which showcases Jeffrey's projects.
 *
 * Run with: bunx playwright test tests/e2e/projects.spec.ts
 * Debug with: PWDEBUG=1 bunx playwright test tests/e2e/projects.spec.ts
 */

// The category filter is a labelled group of toggle buttons (aria-pressed),
// not a tablist: filters narrow one grid rather than switching tab panels.
// The page changed from tabs to toggles in 1d8d324 (Aug 28, 2026).
const categoryFilters = (page: Page) =>
  page.getByRole("group", { name: /filter projects by category/i });
const categoryButton = (page: Page, name: RegExp) =>
  categoryFilters(page).getByRole("button", { name });

// Filter clicks before hydration are lost (aria-pressed never flips).
async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await waitForHydration(page);
}

test.describe("Projects Page - Core Functionality", () => {
  test.beforeEach(async ({ page }) => {
    console.log("[E2E] Navigating to /projects");
    await page.goto("/projects");
    console.log("[E2E] Page loaded");
  });

  test("should load the projects page without errors", async ({ page }) => {
    console.log("[E2E] Testing page load");

    // Check page title
    await expect(page).toHaveTitle(/projects/i);
    console.log("[E2E] Title is correct");

    // Check main heading
    await expect(
      page.getByRole("heading", { name: /industry engines and open-source tools/i, level: 1 })
    ).toBeVisible();
    console.log("[E2E] Main heading visible");

    // Check no error boundaries triggered
    await expect(page.getByText("Something went wrong")).not.toBeVisible();
    await expect(page.getByText("Unable to load")).not.toBeVisible();
    console.log("[E2E] No errors detected");
  });

  test("should display category filter buttons", async ({ page }) => {
    console.log("[E2E] Testing category filter buttons");

    await expect(categoryFilters(page)).toBeVisible();

    // Check all filter buttons exist
    await expect(categoryButton(page, /all work/i)).toBeVisible();
    await expect(categoryButton(page, /products/i)).toBeVisible();
    await expect(categoryButton(page, /research/i)).toBeVisible();
    await expect(categoryButton(page, /open source/i)).toBeVisible();
    await expect(categoryButton(page, /flywheel/i)).toBeVisible();
    console.log("[E2E] All filter buttons visible");
  });

  test("should display tag filter section", async ({ page }) => {
    console.log("[E2E] Testing tag filter section");

    // Check tag filter label
    await expect(page.getByText(/filter by tag/i)).toBeVisible();

    // Check that tag buttons exist
    const tagGroup = page.getByRole("group", {
      name: /filter projects by tags/i,
    });
    await expect(tagGroup).toBeVisible();

    // There should be multiple tag buttons
    const tagButtons = tagGroup.locator("button");
    const tagCount = await tagButtons.count();
    console.log(`[E2E] Found ${tagCount} tag buttons`);
    expect(tagCount).toBeGreaterThan(5);
  });

  test("should display project cards", async ({ page }) => {
    console.log("[E2E] Testing project cards display");

    // Wait for projects grid to be visible
    const projectsGrid = page.locator("#projects-grid");
    await expect(projectsGrid).toBeVisible();

    // Check that project cards exist (articles or links within grid)
    const projectCards = projectsGrid.locator("article, a[href]");
    const cardCount = await projectCards.count();
    console.log(`[E2E] Found ${cardCount} project items`);
    expect(cardCount).toBeGreaterThan(10);
  });

  test("should have GitHub link in footer", async ({ page }) => {
    console.log("[E2E] Testing GitHub footer link");

    const githubLink = page.getByRole("link", { name: /github profile/i });
    await expect(githubLink).toBeVisible();
    await expect(githubLink).toHaveAttribute(
      "href",
      "https://github.com/Dicklesworthstone"
    );
    console.log("[E2E] GitHub link verified");
  });
});

const gridItems = (page: Page) => page.locator("#projects-grid > li");
/** The number a filter button promises, such as 28 in "Open source 28". */
const promisedCount = async (button: ReturnType<typeof categoryButton>) =>
  Number((await button.textContent())?.match(/\d+/)?.[0]);

test.describe("Projects Page - Category Filtering", () => {
  test.beforeEach(async ({ page }) => {
    await gotoHydrated(page, "/projects");
  });

  for (const name of [/industries/i, /products/i, /research/i, /open source/i, /flywheel/i]) {
    test(`shows exactly the projects the ${name.source} filter promises`, async ({ page }) => {
      const all = await gridItems(page).count();
      const button = categoryButton(page, name);
      const promised = await promisedCount(button);
      expect(promised).toBeGreaterThan(0);
      expect(promised).toBeLessThan(all);

      await button.click();
      await expect(gridItems(page)).toHaveCount(promised);
      await expect(page.getByRole("status").filter({ hasText: /showing/i })).toHaveText(
        new RegExp(`Showing ${promised} project`)
      );
    });
  }

  test("returns to every project from a filter", async ({ page }) => {
    const allWork = categoryButton(page, /all work/i);
    const everything = await promisedCount(allWork);
    await categoryButton(page, /products/i).click();
    await expect(gridItems(page)).not.toHaveCount(everything);

    await allWork.click();
    await expect(gridItems(page)).toHaveCount(everything);
    await expect(page.getByText(/^showing/i)).toHaveCount(0);
  });

  test("lists commercial industry projects before everything else", async ({ page }) => {
    const industries = await promisedCount(categoryButton(page, /industries/i));
    const names = () => gridItems(page).getByRole("heading").allTextContents();
    const first = (await names()).slice(0, industries);
    await categoryButton(page, /industries/i).click();
    await expect(gridItems(page)).toHaveCount(industries);
    expect(await names()).toEqual(first);
  });

  test("shows the flywheel diagram only where it belongs", async ({ page }) => {
    const flywheel = page.locator("#flywheel");
    await expect(flywheel).toBeAttached();
    await categoryButton(page, /products/i).click();
    await expect(flywheel).toHaveCount(0);
    await categoryButton(page, /flywheel/i).click();
    await expect(flywheel).toBeAttached();
  });
});

test.describe("Projects Page - Tag Filtering", () => {
  test.beforeEach(async ({ page }) => {
    await gotoHydrated(page, "/projects");
  });

  test("should filter projects when clicking a tag", async ({ page }) => {
    console.log("[E2E] Testing tag filter");

    const tagGroup = page.getByRole("group", {
      name: /filter projects by tags/i,
    });

    const firstTag = tagGroup.locator("button").first();
    const promised = await promisedCount(firstTag);
    await firstTag.click();

    await expect(firstTag).toHaveAttribute("aria-pressed", "true");
    await expect(gridItems(page)).toHaveCount(promised);
  });

  test("should show clear button when tags are selected", async ({ page }) => {
    console.log("[E2E] Testing clear tags button");

    const tagGroup = page.getByRole("group", {
      name: /filter projects by tags/i,
    });

    const all = await gridItems(page).count();
    const firstTag = tagGroup.locator("button").first();
    await firstTag.click();

    const clearButton = page.getByRole("button", { name: /^clear/i });
    await clearButton.click();
    await expect(clearButton).toHaveCount(0);
    await expect(firstTag).toHaveAttribute("aria-pressed", "false");
    await expect(gridItems(page)).toHaveCount(all);
  });

  test("should allow multiple tags to be selected", async ({ page }) => {
    console.log("[E2E] Testing multiple tag selection");

    const tagGroup = page.getByRole("group", {
      name: /filter projects by tags/i,
    });

    const firstTag = tagGroup.locator("button").first();
    const secondTag = tagGroup.locator("button").nth(1);
    const promised = [await promisedCount(firstTag), await promisedCount(secondTag)];
    await firstTag.click();
    await secondTag.click();

    await expect(firstTag).toHaveAttribute("aria-pressed", "true");
    await expect(secondTag).toHaveAttribute("aria-pressed", "true");
    // Tags widen each other: a project needs any one of them.
    const shown = await gridItems(page).count();
    expect(shown).toBeGreaterThanOrEqual(Math.max(...promised));
    expect(shown).toBeLessThanOrEqual(promised[0] + promised[1]);
  });

  test("should deselect tag when clicked again", async ({ page }) => {
    console.log("[E2E] Testing tag toggle off");

    const tagGroup = page.getByRole("group", {
      name: /filter projects by tags/i,
    });
    const firstTag = tagGroup.locator("button").first();

    // Select tag
    await firstTag.click();
    await page.waitForTimeout(200);
    await expect(firstTag).toHaveAttribute("aria-pressed", "true");

    // Deselect tag
    await firstTag.click();
    await page.waitForTimeout(200);
    await expect(firstTag).toHaveAttribute("aria-pressed", "false");
    console.log("[E2E] Tag toggled off");
  });
});

test.describe("Projects Page - Combined Filtering", () => {
  test.beforeEach(async ({ page }) => {
    await gotoHydrated(page, "/projects");
  });

  test("should combine category and tag filters", async ({ page }) => {
    const rust = page
      .getByRole("group", { name: /filter projects by tags/i })
      .getByRole("button", { name: /^Rust \d+$/ });
    const taggedRust = await promisedCount(rust);
    await categoryButton(page, /industries/i).click();
    const industries = await gridItems(page).count();

    await rust.click();
    await expect(page.getByRole("status").filter({ hasText: /showing/i })).toBeVisible();
    const both = await gridItems(page).count();
    expect(both).toBeGreaterThan(0);
    expect(both).toBeLessThanOrEqual(Math.min(industries, taggedRust));
  });
});

test.describe("Projects Page - Accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await gotoHydrated(page, "/projects");
  });

  test("should have proper ARIA attributes on filter buttons", async ({
    page,
  }) => {
    console.log("[E2E] Testing ARIA attributes");

    // The category filter is a labelled group of toggle buttons
    await expect(categoryFilters(page)).toBeVisible();

    // Exactly the active filter is pressed
    await expect(categoryButton(page, /all work/i)).toHaveAttribute("aria-pressed", "true");
    await expect(categoryButton(page, /products/i)).toHaveAttribute("aria-pressed", "false");

    // Filtering results are announced through a polite status region
    await expect(page.locator('[role="status"][aria-live="polite"]').first()).toBeAttached();
    console.log("[E2E] ARIA attributes verified");
  });

  test("should have keyboard-navigable filters", async ({ page, browserName }) => {
    console.log("[E2E] Testing keyboard navigation");

    // Focus the first filter button
    await categoryButton(page, /all work/i).focus();

    // Tab to next filter (Safari's plain Tab skips buttons unless the user opts in)
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");

    // Should move focus
    const focusedElement = page.locator(":focus");
    await expect(focusedElement).toBeVisible();
    console.log("[E2E] Keyboard navigation working");
  });
});

test.describe("Projects Page - Responsive Design", () => {
  test("should display correctly on mobile viewport", async ({ page }) => {
    console.log("[E2E] Testing mobile viewport");

    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/projects");

    // Page should still load
    await expect(
      page.getByRole("heading", { name: /open-source tools/i, level: 1 })
    ).toBeVisible();

    // Filters should be visible
    await expect(categoryFilters(page)).toBeVisible();

    console.log("[E2E] Mobile viewport test passed");
  });

  test("should display correctly on tablet viewport", async ({ page }) => {
    console.log("[E2E] Testing tablet viewport");

    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/projects");

    await expect(
      page.getByRole("heading", { name: /open-source tools/i, level: 1 })
    ).toBeVisible();

    console.log("[E2E] Tablet viewport test passed");
  });
});

test.describe("Projects Page - Detail Pages", () => {
  test("should load agentic flywheel setup detail page with features and installation", async ({ page }) => {
    console.log("[E2E] Testing /projects/agentic-coding-flywheel-setup");
    await page.goto("/projects/agentic-coding-flywheel-setup");

    await expect(
      page.getByRole("heading", { name: /Agentic Flywheel Setup/i, level: 1 })
    ).toBeVisible();

    await expect(page.getByRole("heading", { name: /^features$/i, level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: /^installation$/i, level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: /^usage$/i, level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: /^related projects$/i, level: 2 })).toBeVisible();
    console.log("[E2E] Flywheel setup detail page verified");
  });

  test("should load destructive command guard detail page", async ({ page }) => {
    console.log("[E2E] Testing /projects/destructive-command-guard");
    await page.goto("/projects/destructive-command-guard");

    await expect(
      page.getByRole("heading", { name: /Destructive Command Guard/i, level: 1 })
    ).toBeVisible();

    await expect(page.getByText(/SIMD-accelerated pattern matching/i)).toBeVisible();

    await expect(page.getByRole("heading", { name: /^starred by$/i, level: 2 })).toBeVisible();
    await expect(page.getByRole("link", { name: /John Resig.*Created jQuery/i })).toHaveAttribute(
      "href",
      "https://github.com/jeresig"
    );
    console.log("[E2E] Destructive command guard detail page verified");
  });
});

test.describe("Site search", () => {
  test("puts products and live sites ahead of the source code", async ({ page }) => {
    await gotoHydrated(page, "/projects");
    await page.keyboard.press("/");
    const input = page.getByLabel("Search commands");
    await expect(input).toBeFocused();

    const results = page.getByRole("option");
    for (const [query, first] of [
      ["quartertone", "QuarterTone"], // a paid product
      ["frankenmining", "FrankenMining"], // the site, then the repository
      ["ntm-tool.com", "NTM"], // by address
    ]) {
      await input.fill(query);
      await expect(results.first()).toContainText(first);
      await expect(page.getByRole("group", { name: "Products and sites" })).toBeVisible();
    }

    await input.fill("frankenmining");
    await expect(results).toHaveCount(2);
    await expect(page.getByRole("group", { name: "Projects", exact: true }).getByRole("option")).toHaveCount(1);

    // Phone keyboards add a space after a suggested word.
    await input.fill("frankenmining ");
    await expect(results).toHaveCount(2);
  });

  test("finds an essay by a word deep in its text", async ({ page }) => {
    await gotoHydrated(page, "/projects");
    await page.keyboard.press("/");
    const input = page.getByLabel("Search commands");
    await expect(input).toBeFocused();

    // Neither word is in a title or a summary, or near the start of the text.
    for (const [query, essay] of [
      ["mortgage", /TaxGPT/],
      ["sqlite", /Making Complex Code Changes/],
    ] as const) {
      await input.fill(query);
      // This group is only there when the text search found something.
      await expect(page.getByRole("group", { name: "Content Search" }).getByRole("option", { name: essay })).toBeVisible();
    }
  });

  test("closes when the browser goes back to another page", async ({ page }) => {
    await gotoHydrated(page, "/projects");
    await page.getByRole("contentinfo").getByRole("link", { name: "About", exact: true }).click();
    await expect(page).toHaveURL(/\/about$/);

    await page.keyboard.press("/");
    await expect(page.getByLabel("Search commands")).toBeFocused();
    await page.goBack();

    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByLabel("Search commands")).toHaveCount(0);
    // The page under it has to scroll again.
    await expect(page.locator("body")).not.toHaveCSS("position", "fixed");
  });
});

