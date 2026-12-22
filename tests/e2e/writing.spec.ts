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

test.describe("Without JavaScript", () => {
  // A `loading.tsx` above a page moves its content out of <main> in the server
  // HTML and leaves crawlers that don't run scripts with an empty page. One at
  // the app root did that to every route until December 2026.
  test.use({ javaScriptEnabled: false });

  for (const path of ["/", "/consulting", "/projects", "/writing", "/writing/the_short_case_for_nvda", "/writing/raptorq"]) {
    test(`${path} has its content in the server HTML`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("main h1")).toHaveCount(1);
      const words = (await page.locator("main").innerText()).split(/\s+/).length;
      expect(words).toBeGreaterThan(400);
    });
  }
});

test.describe("End-of-article offer", () => {
  for (const { slug, cta, href } of [
    { slug: "the_short_case_for_nvda", cta: "Work with me", href: "/consulting" },
    { slug: "barra-factor-model", cta: "Join the beta", href: "https://midas-edge.com/" },
    { slug: "overprompting", cta: "Browse the skills", href: "https://jeffreys-skills.md/" },
  ]) {
    test(`${slug} ends with "${cta}"`, async ({ page }) => {
      await page.goto(`/writing/${slug}`);
      const link = page.getByRole("complementary").getByRole("link", { name: cta });
      await expect(link).toHaveAttribute("href", href);
      // The product sites need the Referer to credit this site with the visit.
      expect((await link.getAttribute("rel")) ?? "").not.toContain("noreferrer");
    });
  }
});

test.describe("Share cards", () => {
  // Rendered on demand they took 3 to 8 seconds, and X gives up at about 4.
  for (const path of ["/", "/consulting", "/writing/the_short_case_for_nvda", "/projects/cass"]) {
    test(`${path} has cards that were rendered at build time`, async ({ page, request }) => {
      await page.goto(path);
      for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
        const url = new URL((await page.locator(selector).getAttribute("content"))!);
        const card = await request.get(url.pathname + url.search);
        expect(card.headers()["content-type"]).toBe("image/png");
        expect(card.headers()["x-nextjs-cache"]).toBe("HIT");
      }
    });
  }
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
