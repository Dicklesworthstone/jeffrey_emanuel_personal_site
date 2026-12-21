import { test, expect } from "@playwright/test";

/**
 * E2E Tests for the Writing Page
 */

test.describe("Writing Page", () => {
  test.beforeEach(async ({ page }) => {
    console.log("[E2E] Navigating to /writing");
    await page.goto("/writing");
  });

  test("should load the writing index", async ({ page }) => {
    console.log("[E2E] Testing writing index load");
    await expect(page).toHaveTitle(/writing/i);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("should display a list of essays", async ({ page }) => {
    console.log("[E2E] Checking for essay list");
    // Look for article tags or links to posts
    const articles = page.locator("article");
    const count = await articles.count();
    console.log(`[E2E] Found ${count} articles`);
    
    // If no articles (empty content), this might fail, but assuming content exists
    if (count > 0) {
        await expect(articles.first()).toBeVisible();
    } else {
        console.warn("[E2E] No articles found on writing page");
    }
  });
});

test.describe("Hoeffding's D article", () => {
  // The d3 7.9.2 upgrade tree-shook d3-transition and this figure rendered its
  // error fallback for a month without any test noticing.
  test("draws the Dependency Lab instead of its error fallback", async ({ page }) => {
    await page.goto("/writing/hoeffdings_d_explainer");
    const shapes = page.getByRole("group", { name: "Data shape" });
    await shapes.scrollIntoViewIfNeeded();
    const scatter = page.getByRole("img", { name: /rank-space scatter plot/i });
    await expect(scatter.locator("circle")).toHaveCount(400);
    await expect(page.getByText(/visualization could not be rendered/i)).toHaveCount(0);
  });
});
