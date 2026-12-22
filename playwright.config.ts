import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright E2E test configuration
 * @see https://playwright.dev/docs/test-configuration
 */

// Safari's engine, on by default: it is what iPhone visitors get. Install it
// with `bunx playwright install webkit`, or set SKIP_WEBKIT=true on a machine
// that lacks its system libraries.
const SKIP_WEBKIT = process.env.SKIP_WEBKIT === "true";

// The browser projects below (the pre-push gate runs --project=chromium) skip
// two kinds of spec that do not test the local change:
// - `_*.spec.ts`: one-off probes left from debugging sessions; several end in
//   expect(true).toBe(true) and one drives the live site. Run them on demand
//   with --project=diagnostics.
// - production-health.spec.ts: a post-deploy check of jeffreyemanuel.com. Run it
//   with --project=production after a Vercel deploy.
// The pre-push gate (`bun run test:e2e:gate`) builds first and sets
// E2E_SERVER=production, so it tests what ships: `next start` serves the build,
// and performance budgets (LCP, FCP) mean something. A plain `playwright test`
// keeps the webpack dev server for iterating on specs.
const PRODUCTION_SERVER = process.env.E2E_SERVER === "production";

const DIAGNOSTIC_SPECS = /[\\/]_[^\\/]*\.spec\.ts$/;
const PRODUCTION_SPECS = /production-health\.spec\.ts$/;
const NON_GATE_SPECS = [DIAGNOSTIC_SPECS, PRODUCTION_SPECS];

export default defineConfig({
  testDir: "./tests/e2e",
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use */
  reporter: "html",
  /* Shared settings for all projects below */
  use: {
    /* Base URL to use in actions like `await page.goto('/')` */
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    /* Collect trace when retrying the failed test */
    trace: "on-first-retry",
    /* Screenshot on failure */
    screenshot: "only-on-failure",
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: "chromium",
      testIgnore: NON_GATE_SPECS,
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
    {
      name: "firefox",
      testIgnore: NON_GATE_SPECS,
      use: { ...devices["Desktop Firefox"] },
    },
    // WebKit/Safari tests - skip if dependencies not installed
    // Install with: sudo npx playwright install-deps webkit
    ...(!SKIP_WEBKIT ? [{
      name: "webkit",
      testIgnore: NON_GATE_SPECS,
      use: { ...devices["Desktop Safari"] },
    }] : []),
    /* Test against mobile viewports */
    {
      name: "Mobile Chrome",
      testIgnore: NON_GATE_SPECS,
      use: { ...devices["Pixel 5"] },
    },
    // Mobile Safari - also requires WebKit
    ...(!SKIP_WEBKIT ? [{
      name: "Mobile Safari",
      testIgnore: NON_GATE_SPECS,
      use: { ...devices["iPhone 12"] },
    }] : []),
    /* Opt-in projects for the specs the gate skips (see NON_GATE_SPECS) */
    {
      name: "diagnostics",
      testMatch: DIAGNOSTIC_SPECS,
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
    {
      name: "production",
      testMatch: PRODUCTION_SPECS,
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
  ],

  /* Run your local dev server before starting the tests */
  webServer: {
    // Turbopack has intermittently corrupted its task DB under repeated
    // Playwright-driven dev-server spins in this repo, so keep the test lane
    // on webpack until the underlying issue is resolved.
    command: PRODUCTION_SERVER ? "bun run start" : "bun run dev -- --webpack",
    url: "http://localhost:3000",
    // Never reuse a server for the gate: a dev server left on :3000 would be
    // tested in place of the production build.
    reuseExistingServer: !process.env.CI && !PRODUCTION_SERVER,
    timeout: 120 * 1000,
  },
});
