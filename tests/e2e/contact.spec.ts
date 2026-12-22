import { test, expect } from "@playwright/test";
import { siteConfig } from "../../lib/site-config";
import { waitForHydration } from "./support/page-ready";

/**
 * E2E Tests for the Contact Page
 *
 * Verifies the contact form, layout, and social links.
 */

test.describe("Contact Page", () => {
  test.beforeEach(async ({ page }) => {
    console.log("[E2E] Navigating to /contact");
    await page.goto("/contact");
    console.log("[E2E] Page loaded");
  });

  test("should load the contact page correctly", async ({ page }) => {
    console.log("[E2E] Testing page load");
    
    // Check title
    await expect(page).toHaveTitle(/contact/i);
    
    // Check main heading
    await expect(page.getByRole("heading", { name: /get in touch/i, level: 1 })).toBeVisible();
    console.log("[E2E] Heading visible");
    
    // Check email link
    const emailLink = page.getByRole("link", { name: /jeffreyemanuel@gmail.com/i });
    await expect(emailLink).toBeVisible();
    await expect(emailLink).toHaveAttribute("href", "mailto:jeffreyemanuel@gmail.com");
    console.log("[E2E] Email link verified");
  });

  test("should render social links", async ({ page }) => {
    console.log("[E2E] Testing social links");
    
    const xLink = page.getByRole("link", { name: /x \/ @doodlestein/i });
    await expect(xLink).toBeVisible();
    await expect(xLink).toHaveAttribute("href", "https://x.com/doodlestein");
    
    const githubLink = page.getByRole("link", { name: /github – dicklesworthstone/i });
    await expect(githubLink).toBeVisible();
    await expect(githubLink).toHaveAttribute("href", "https://github.com/Dicklesworthstone");
    
    console.log("[E2E] Social links verified");
  });

  // Links into a section of another page used to keep the old scroll offset:
  // app/loading.tsx paints before the section exists and Next drops the jump.
  // The jump must also be instant, which is what the attribute tells Next.
  test("the consulting button lands on the inquiry form", async ({ page }) => {
    await waitForHydration(page);
    await expect(page.locator("html")).toHaveAttribute("data-scroll-behavior", "smooth");
    await page.getByRole("link", { name: /start a consulting inquiry/i }).click();
    await expect(page).toHaveURL(/\/consulting#consulting-inquiry$/);
    await expect(page.locator("#consulting-inquiry")).toBeInViewport({ ratio: 0.3 });
    await expect(page.getByLabel("Work email")).toBeInViewport();
  });

  // The newsletter ships behind siteConfig.features.newsletter (off while the
  // Buttondown list 404s, bd-4xqp), so check whichever state the flag says.
  test("should show the newsletter signup only when the feature is on", async ({ page }) => {
    console.log(`[E2E] Newsletter feature flag: ${siteConfig.features.newsletter}`);

    if (siteConfig.features.newsletter) {
      // The newsletter on contact page uses "Or just follow along" heading
      await expect(page.getByText("Or just follow along")).toBeVisible();

      // Check input exists (visually hidden label "Email address")
      await expect(page.getByLabel("Email address")).toBeVisible();

      // Check button exists
      await expect(page.getByRole("button", { name: /subscribe/i })).toBeVisible();
      console.log("[E2E] Newsletter component verified");
    } else {
      // A disabled newsletter must not render a form that cannot deliver
      await expect(page.getByRole("heading", { name: /get in touch/i, level: 1 })).toBeVisible();
      await expect(page.getByText("Or just follow along")).toHaveCount(0);
      await expect(page.getByRole("button", { name: /subscribe/i })).toHaveCount(0);
      console.log("[E2E] Newsletter correctly hidden");
    }
  });
});