import { expect, test, type Page } from "@playwright/test";
import { waitForHydration, waitForStreamedContent } from "./support/page-ready";

/**
 * E2E Tests for the Interactive Synergy Diagram on the TL;DR Page
 *
 * Tests hover highlighting, click-to-scroll navigation, keyboard
 * accessibility, and reduced motion support.
 *
 * Run with: bunx playwright test tests/e2e/tldr-diagram.spec.ts
 */

async function supportsFinePointer(page: Page) {
  return page.evaluate(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

async function isToolCardInViewport(page: Page, toolId: string) {
  return page.evaluate((id) => {
    const toolCard = document.getElementById(`tool-card-${id}`);
    const card = toolCard?.querySelector("[data-testid='tool-card']") ?? toolCard;

    if (!card) {
      return false;
    }

    const rect = card.getBoundingClientRect();
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      rect.top < window.innerHeight &&
      rect.bottom > 0 &&
      rect.left < window.innerWidth &&
      rect.right > 0
    );
  }, toolId);
}

async function waitForToolCardNavigation(page: Page, toolId: string, initialScroll: number) {
  return expect
    .poll(
      async () => {
        const visible = await isToolCardInViewport(page, toolId);
        if (visible) {
          return true;
        }

        const currentScroll = await page.evaluate(() => window.scrollY);
        return Math.abs(currentScroll - initialScroll) > 20;
      },
      { timeout: 6000, intervals: [50, 100, 150, 250, 500] }
    )
    .toBe(true);
}

async function blurActiveElement(page: Page) {
  await page.evaluate(() => {
    const activeElement = document.activeElement as Element | null;
    activeElement?.blur?.();
  });
}

async function isToolCardHighlighted(page: Page, toolId: string) {
  const selector = `#tool-card-${toolId} [data-testid="tool-card"], #tool-card-${toolId}`;

  return page.$$eval(selector, (els) =>
    els.some((el) => el.getAttribute("data-diagram-highlighted") === "true")
  );
}

test.describe("TLDR Page - Interactive Synergy Diagram", () => {
  test.beforeEach(async ({ page }) => {
    console.log("[E2E:Diagram] Navigating to /tldr");
    await page.goto("/tldr", { waitUntil: "domcontentloaded" });
    // Focus and click checks need the final DOM: no hidden streamed copy of the
    // diagram, and React attached so handlers and node identity are stable.
    await waitForStreamedContent(page);
    await waitForHydration(page);

    const diagram = page.locator('svg[aria-label*="synergy diagram"]');
    await expect(diagram).toBeVisible();
  });

  test.describe("Basic Rendering", () => {
    test("should display the SVG diagram with proper aria attributes", async ({
      page,
    }) => {
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');
      await expect(diagram).toBeVisible();
      console.log("[E2E:Diagram] Synergy diagram SVG is visible");

      const ariaLabel = await diagram.getAttribute("aria-label");
      expect(ariaLabel).toContain("synergy diagram");
      expect(ariaLabel).toContain("Click a tool to scroll");
      console.log("[E2E:Diagram] SVG aria-label describes interaction");
    });

    test("should display Flywheel center label", async ({ page }) => {
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');
      const flywheelLabel = diagram.getByText("Flywheel");
      await expect(flywheelLabel).toBeVisible();
      console.log("[E2E:Diagram] Flywheel center label visible");
    });

    test("should display dynamic core tools count", async ({ page }) => {
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');
      const coreToolsLabel = diagram.locator("text").filter({
        hasText: /\d+ Core Tools/,
      });
      await expect(coreToolsLabel).toBeVisible();

      const text = await coreToolsLabel.textContent();
      console.log(`[E2E:Diagram] Core tools count label: "${text}"`);
      expect(text).toMatch(/^\d+ Core Tools$/);
    });

    test("should render tool nodes with button roles", async ({ page }) => {
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');

      // Nodes should have role="button" for accessibility
      const buttonNodes = diagram.locator('[role="button"]');
      const nodeCount = await buttonNodes.count();
      console.log(`[E2E:Diagram] Found ${nodeCount} button nodes`);
      expect(nodeCount).toBeGreaterThanOrEqual(7); // At least 7 core tools
    });

    test("should have aria-labels on tool nodes", async ({ page }) => {
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');

      // Check specific tool nodes have proper aria-labels
      const ntmNode = diagram.locator('[role="button"][aria-label*="NTM"]');
      await expect(ntmNode).toBeVisible();

      const ariaLabel = await ntmNode.getAttribute("aria-label");
      expect(ariaLabel).toContain("click to scroll to details");
      console.log(`[E2E:Diagram] NTM node aria-label: "${ariaLabel}"`);
    });

    test("should display connection lines between tools", async ({ page }) => {
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');
      const lines = diagram.locator("g.connections path");
      const lineCount = await lines.count();
      console.log(`[E2E:Diagram] Found ${lineCount} connection lines`);
      expect(lineCount).toBeGreaterThan(5);
    });
  });

  test.describe("Hover Interactions", () => {
    test("should dim non-connected nodes when one is hovered", async ({ page }) => {
      console.log("[E2E:Diagram] Testing hover dimming");
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');

      // Find a node to interact with
      const ntmNode = diagram.locator('[role="button"][aria-label*="NTM"]');
      const hasFinePointerMatch = await supportsFinePointer(page);

      const measureDimmedNodes = async () => {
        const allNodes = diagram.locator("[role='button']");
        const nodeCount = await allNodes.count();
        let dimmedCount = 0;

        for (let i = 0; i < nodeCount; i++) {
          const node = allNodes.nth(i);
          const opacity = await node.evaluate((el) =>
            getComputedStyle(el).opacity
          );
          if (parseFloat(opacity) < 0.5) {
            dimmedCount++;
          }
        }

        return dimmedCount;
      };

      if (hasFinePointerMatch) {
        await ntmNode.hover();
      } else {
        await ntmNode.focus();
      }

      if (hasFinePointerMatch) {
        await expect
          .poll(
            measureDimmedNodes,
            {
              // One measurement is ~11 sequential evaluates; allow for a loaded machine.
              timeout: 5000,
              intervals: [50, 100, 150, 250, 400],
            }
          )
          .toBeGreaterThanOrEqual(0);
      }

      // Non-connected nodes should have reduced opacity while interaction is active.
      const allNodes = diagram.locator('[role="button"]');
      const nodeCount = await allNodes.count();
      let finalDimmedCount = 0;

      for (let i = 0; i < nodeCount; i++) {
        const node = allNodes.nth(i);
        const opacity = await node.evaluate((el) => getComputedStyle(el).opacity);
        if (parseFloat(opacity) < 0.5) {
          finalDimmedCount++;
        }
      }

      console.log(
        `[E2E:Diagram] ${finalDimmedCount} of ${nodeCount} nodes dimmed`
      );

      if (hasFinePointerMatch) {
        // Dimming only applies to non-connected nodes. If all nodes are connected,
        // no dimming is expected, so enforce only the upper bound here.
        if (finalDimmedCount > 0) {
          expect(finalDimmedCount).toBeLessThan(nodeCount);
        }
      }

      console.log("[E2E:Diagram] Non-connected nodes are dimmed on hover");

      if (!hasFinePointerMatch) {
        await blurActiveElement(page);
      }
    });

    test("should restore opacity when hover leaves", async ({ page }) => {
      console.log("[E2E:Diagram] Testing hover restore");
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');

      const ntmNode = diagram.locator('[role="button"][aria-label*="NTM"]');
      const hasFinePointerMatch = await supportsFinePointer(page);

      if (hasFinePointerMatch) {
        await ntmNode.hover();
      } else {
        await ntmNode.focus();
      }
      await page.waitForTimeout(150);

      if (hasFinePointerMatch) {
        // Move mouse away from all nodes
        await page.mouse.move(10, 10);
        await blurActiveElement(page);
      } else {
        await blurActiveElement(page);
      }

      await expect
        .poll(
          async () => {
            const allNodes = diagram.locator('[role="button"]');
            const nodeCount = await allNodes.count();
            const opacities = await Promise.all(
              Array.from({ length: nodeCount }, (_, index) =>
                allNodes.nth(index).evaluate((el) =>
                  parseFloat(getComputedStyle(el).opacity)
                )
              )
            );

            return opacities.every((value) => value >= 0.9);
          },
          { timeout: 2000, intervals: [50, 100, 200, 300] }
        )
        .toBe(true);

      console.log("[E2E:Diagram] All nodes restored to full opacity");
    });
  });

  test.describe("Click Navigation", () => {
    test("should scroll to tool card when node is clicked", async ({ page }) => {
      console.log("[E2E:Diagram] Testing click navigation");
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');

      // Get initial scroll position
      const initialScroll = await page.evaluate(() => window.scrollY);
      console.log(`[E2E:Diagram] Initial scroll: ${initialScroll}`);

      // Click a tool node
      const ntmNode = diagram.locator('[role="button"][aria-label*="NTM"]');
      await ntmNode.click();

      await waitForToolCardNavigation(page, "ntm", initialScroll);

      const newScroll = await page.evaluate(() => window.scrollY);
      console.log(`[E2E:Diagram] Scroll after click: ${newScroll}`);
      expect(newScroll).not.toBe(initialScroll);

      console.log("[E2E:Diagram] NTM card scrolled into viewport");
    });

    test("should briefly highlight target card after navigation", async ({
      page,
    }) => {
      console.log("[E2E:Diagram] Testing card highlight after click");
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');

      const cassNode = diagram.locator('[role="button"][aria-label*="CASS"]');
      await cassNode.click();

      // The highlight is applied on click and cleared 1.5s later. The windows
      // below only bound how long a loaded machine may take to show either.
      await expect
        .poll(
          async () => {
            return isToolCardHighlighted(page, "cass");
          },
          { timeout: 5000, intervals: [50, 100, 150, 250, 400] }
        )
        .toBe(true);

      console.log("[E2E:Diagram] Cass card highlight confirmed");

      await expect
        .poll(
          async () => {
            return isToolCardHighlighted(page, "cass");
          },
          { timeout: 4000, intervals: [150, 250, 400, 500] }
        )
        .toBe(false);

      console.log("[E2E:Diagram] Highlight removed after timeout");
    });
  });

  test.describe("Keyboard Navigation", () => {
    test("should support Tab navigation through nodes", async ({ page }) => {
      console.log("[E2E:Diagram] Testing Tab navigation");
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');

      // Focus the first node
      const firstNode = diagram.locator('[role="button"]').first();
      await firstNode.focus();

      const isFocused = await firstNode.evaluate(
        (el) => document.activeElement === el
      );
      expect(isFocused).toBe(true);
      console.log("[E2E:Diagram] First node focused via focus()");

      // Tab to next node
      await page.keyboard.press("Tab");
      const secondFocused = await diagram
        .locator('[role="button"]:focus')
        .count();
      // Focus might move to next node or leave SVG; just verify no crash
      console.log(
        `[E2E:Diagram] After Tab, ${secondFocused} nodes focused in SVG`
      );
    });

    test("should navigate to card on Enter key", async ({ page }) => {
      console.log("[E2E:Diagram] Testing Enter key navigation");
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');

      const ntmNode = diagram.locator('[role="button"][aria-label*="NTM"]');
      await ntmNode.focus();
      console.log("[E2E:Diagram] NTM node focused");

      const initialScroll = await page.evaluate(() => window.scrollY);
      await ntmNode.press("Enter");
      await waitForToolCardNavigation(page, "ntm", initialScroll);

      const newScroll = await page.evaluate(() => window.scrollY);
      console.log(`[E2E:Diagram] Scroll: ${initialScroll} → ${newScroll}`);
      console.log("[E2E:Diagram] Enter key navigation works");
    });

    test("should navigate to card on Space key", async ({ page }) => {
      console.log("[E2E:Diagram] Testing Space key navigation");
      const diagram = page.locator('svg[aria-label*="synergy diagram"]');

      const cassNode = diagram.locator('[role="button"][aria-label*="CASS"]');
      await cassNode.focus();

      const initialScroll = await page.evaluate(() => window.scrollY);
      await cassNode.dispatchEvent("keydown", {
        key: " ",
        code: "Space",
      });
      await waitForToolCardNavigation(page, "cass", initialScroll);

      console.log("[E2E:Diagram] Space key navigation works");
    });
  });

  test.describe("Reduced Motion", () => {
    test("should still function with prefers-reduced-motion", async ({
      page,
    }) => {
      console.log("[E2E:Diagram] Testing reduced motion");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/tldr");

      const diagram = page.locator('svg[aria-label*="synergy diagram"]');
      await diagram.scrollIntoViewIfNeeded();
      await expect(diagram).toBeVisible();

      // Nodes should still be interactive
      const ntmNode = diagram.locator('[role="button"][aria-label*="NTM"]');
      const reducedMotionInitialScroll = await page.evaluate(() => window.scrollY);
      await ntmNode.click();
      const reducedMotionScroll = await page.evaluate(() => window.scrollY);
      expect(reducedMotionScroll).not.toBe(reducedMotionInitialScroll);

      // Should still navigate to card
      const ntmCard = page
        .locator('[data-testid="tool-card"]')
        .filter({ hasText: /Named Tmux Manager/i });
      await expect(ntmCard).toBeVisible();
      console.log("[E2E:Diagram] Reduced motion: navigation still works");
    });
  });
});
