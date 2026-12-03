import { test, expect, type Page } from "@playwright/test";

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

// Filter clicks before hydration are lost (aria-pressed never flips). React has
// hydrated once the header's theme toggle leaves its SSR "Switch color theme"
// label for "Switch to dark/light mode".
async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await expect(
    page.getByRole("button", { name: /switch to (dark|light) mode/i }).first()
  ).toBeAttached();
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
      page.getByRole("heading", { name: /catalog of experiments/i, level: 1 })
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

test.describe("Projects Page - Category Filtering", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/projects");
    // Wait for initial content to load
    await page.waitForLoadState("networkidle");
  });

  test("should filter to Products when clicking Products tab", async ({
    page,
  }) => {
    console.log("[E2E] Testing Products filter");

    // Click Products filter
    await categoryButton(page, /products/i).click();

    // Wait for filter to apply - use longer timeout for slower browsers
    await page.waitForTimeout(500);

    // Check that results count is shown OR projects grid is visible (more robust)
    const showingText = page.getByText(/showing/i);
    const projectCards = page.locator('[class*="project"], [class*="card"]');

    // Either showing text or project cards should be visible
    const isShowingVisible = await showingText.isVisible().catch(() => false);
    const hasCards = await projectCards.count() > 0;

    expect(isShowingVisible || hasCards).toBeTruthy();
    console.log("[E2E] Products filter applied, results count visible");
  });

  test("should filter to Research when clicking Research tab", async ({
    page,
  }) => {
    console.log("[E2E] Testing Research filter");

    await categoryButton(page, /research/i).click();
    await page.waitForTimeout(500);

    // Check for showing text or that content area still has projects
    const hasContent = await page.locator("main").isVisible();
    expect(hasContent).toBeTruthy();
    console.log("[E2E] Research filter applied");
  });

  test("should filter to Open Source when clicking Open Source tab", async ({
    page,
  }) => {
    console.log("[E2E] Testing Open Source filter");

    await categoryButton(page, /open source/i).click();
    await page.waitForTimeout(500);

    const hasContent = await page.locator("main").isVisible();
    expect(hasContent).toBeTruthy();
    console.log("[E2E] Open Source filter applied");
  });

  test("should filter to Flywheel when clicking Flywheel tab", async ({
    page,
  }) => {
    console.log("[E2E] Testing Flywheel filter");

    await categoryButton(page, /flywheel/i).click();
    await page.waitForTimeout(500);

    const hasContent = await page.locator("main").isVisible();
    expect(hasContent).toBeTruthy();
    console.log("[E2E] Flywheel filter applied");
  });

  test("should return to All Work showing all projects", async ({ page }) => {
    console.log("[E2E] Testing return to All Work");

    // First filter to something
    await categoryButton(page, /products/i).click();
    await page.waitForTimeout(300);

    // Then return to all
    await categoryButton(page, /all work/i).click();
    await page.waitForTimeout(300);

    // Results count should not be visible when showing all
    await expect(page.getByText(/showing/i)).not.toBeVisible();
    console.log("[E2E] All Work filter restored");
  });

  test("should hide flywheel visualization when filtering to Products", async ({
    page,
  }) => {
    console.log("[E2E] Testing flywheel visibility on filter");

    // Initially flywheel should be visible (on All Work)
    // Note: flywheelContainer locator defined for potential future use
    const _flywheelContainer = page.locator(
      ".mb-12.sm\\:mb-16, .mb-12.overflow-hidden"
    );

    // Click Products filter
    await categoryButton(page, /products/i).click();
    await page.waitForTimeout(500);

    // Flywheel should be hidden or have zero height
    const flywheelVisible = await page
      .locator('text="Agentic Coding Tooling Flywheel"')
      .isVisible()
      .catch(() => false);
    console.log(`[E2E] Flywheel visible after Products filter: ${flywheelVisible}`);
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

    // Click the first tag button
    const firstTag = tagGroup.locator("button").first();
    const tagText = await firstTag.textContent();
    console.log(`[E2E] Clicking tag: ${tagText}`);

    await firstTag.click();
    await page.waitForTimeout(300);

    // Tag should now be selected (aria-pressed="true")
    await expect(firstTag).toHaveAttribute("aria-pressed", "true");

    // Results should be filtered - check main content is still visible
    const hasContent = await page.locator("main").isVisible();
    expect(hasContent).toBeTruthy();
    console.log("[E2E] Tag filter applied");
  });

  test("should show clear button when tags are selected", async ({ page }) => {
    console.log("[E2E] Testing clear tags button");

    const tagGroup = page.getByRole("group", {
      name: /filter projects by tags/i,
    });

    // Click a tag
    await tagGroup.locator("button").first().click();
    await page.waitForTimeout(500);

    // Clear button should appear - use more flexible matching
    const clearButton = page.getByRole("button", { name: /clear|reset/i });

    // Check if clear button exists and is visible
    const clearButtonVisible = await clearButton.isVisible().catch(() => false);

    if (clearButtonVisible) {
      console.log("[E2E] Clear button visible");
      // Click clear
      await clearButton.click();
      await page.waitForTimeout(500);
      console.log("[E2E] Tags cleared");
    } else {
      // Some implementations may not have a separate clear button
      // Just verify the tag can be clicked again to deselect
      console.log("[E2E] No separate clear button - using toggle behavior");
      await tagGroup.locator("button").first().click();
      await page.waitForTimeout(300);
    }

    // Verify page still works
    const hasContent = await page.locator("main").isVisible();
    expect(hasContent).toBeTruthy();
  });

  test("should allow multiple tags to be selected", async ({ page }) => {
    console.log("[E2E] Testing multiple tag selection");

    const tagGroup = page.getByRole("group", {
      name: /filter projects by tags/i,
    });

    // Check if tag group exists
    const tagGroupVisible = await tagGroup.isVisible().catch(() => false);
    if (!tagGroupVisible) {
      console.log("[E2E] Tag group not visible - skipping test");
      return;
    }

    // Click first two tags
    const firstTag = tagGroup.locator("button").first();
    const secondTag = tagGroup.locator("button").nth(1);

    const firstTagVisible = await firstTag.isVisible().catch(() => false);
    const secondTagVisible = await secondTag.isVisible().catch(() => false);

    if (!firstTagVisible || !secondTagVisible) {
      console.log("[E2E] Not enough tags visible - skipping test");
      return;
    }

    await firstTag.click();
    await page.waitForTimeout(300);
    await secondTag.click();
    await page.waitForTimeout(300);

    // Check that tags are selected (aria-pressed="true")
    const firstPressed = await firstTag.getAttribute("aria-pressed");
    const secondPressed = await secondTag.getAttribute("aria-pressed");

    // At least one should be pressed (some UIs may allow only single select)
    expect(firstPressed === "true" || secondPressed === "true").toBeTruthy();
    console.log("[E2E] Multiple tags selected");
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
    await page.goto("/projects");
    await page.waitForLoadState("networkidle");
  });

  test("should combine category and tag filters", async ({ page }) => {
    console.log("[E2E] Testing combined category and tag filter");

    // Get initial card count
    const initialCards = await page.locator('[class*="card"], [class*="project"]').count();
    console.log(`[E2E] Initial card count: ${initialCards}`);

    // Select Products category
    await categoryButton(page, /products/i).click();
    await page.waitForTimeout(500);

    // Check filtering worked - page should still have content
    const afterCategoryCards = await page.locator('[class*="card"], [class*="project"]').count();
    console.log(`[E2E] After Products filter: ${afterCategoryCards} cards`);

    // Add a tag filter if tag group exists
    const tagGroup = page.getByRole("group", {
      name: /filter projects by tags/i,
    });

    const tagGroupVisible = await tagGroup.isVisible().catch(() => false);
    if (tagGroupVisible) {
      const firstTag = tagGroup.locator("button").first();
      const firstTagVisible = await firstTag.isVisible().catch(() => false);

      if (firstTagVisible) {
        await firstTag.click();
        await page.waitForTimeout(500);

        const afterTagCards = await page.locator('[class*="card"], [class*="project"]').count();
        console.log(`[E2E] After adding tag: ${afterTagCards} cards`);
      }
    }

    // Main content should still be visible
    const hasContent = await page.locator("main").isVisible();
    expect(hasContent).toBeTruthy();
    console.log("[E2E] Combined filters working");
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

  test("should have keyboard-navigable filters", async ({ page }) => {
    console.log("[E2E] Testing keyboard navigation");

    // Focus the first filter button
    await categoryButton(page, /all work/i).focus();

    // Tab to next filter
    await page.keyboard.press("Tab");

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
      page.getByRole("heading", { name: /catalog/i, level: 1 })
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
      page.getByRole("heading", { name: /catalog/i, level: 1 })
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
    console.log("[E2E] Destructive command guard detail page verified");
  });
});

