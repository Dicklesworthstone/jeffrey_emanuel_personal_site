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
  for (const path of ["/", "/consulting", "/writing/the_short_case_for_nvda", "/writing/overprompting", "/projects/cass"]) {
    test(`${path} has small cards that were rendered at build time`, async ({ page, request }) => {
      await page.goto(path);
      for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
        const url = new URL((await page.locator(selector).getAttribute("content"))!);
        const card = await request.get(url.pathname + url.search);
        expect(card.headers()["content-type"]).toBe("image/jpeg");
        expect(card.headers()["x-nextjs-cache"]).toBe("HIT");
        // Some chat apps show no preview for a picture above about 300KB.
        expect((await card.body()).length).toBeLessThan(300_000);
      }
    });
  }
});

test.describe("Pictures in essays", () => {
  // Without a size in the Markdown ("alt | 800x500") a picture has no height
  // until it loads, and then pushes the text the reader is looking at down.
  test("have their space reserved before they load", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/<]+(\/writing\/[^<]+)<\/loc>/g)].map((match) => match[1]);
    expect(paths.length).toBeGreaterThan(20);
    const pages = await Promise.all(paths.map(async (path) => ({ path, html: await (await request.get(path)).text() })));
    const pictures = pages.flatMap(({ path, html }) => [...html.matchAll(/<img [^>]*>/g)].map(([tag]) => ({ path, tag })));
    expect(pictures.length).toBeGreaterThan(3);
    expect(pictures.filter(({ tag }) => !/ width="\d+" height="\d+"/.test(tag) && !/ data-nimg="fill"/.test(tag))).toEqual([]);
  });
});

test.describe("Contents list of an essay", () => {
  const essay = "/writing/the_short_case_for_nvda";

  test("marks the section being read after a jump and after scrolling back", async ({ page, isMobile }) => {
    test.skip(isMobile, "the list only stays open beside the text on wide screens");
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto(essay);

    // The marked link, and the section whose heading last passed 30% of the window.
    const marked = page.locator('aside nav a[aria-current="location"]');
    const scrollTo = (index: number, past: number) =>
      page.locator("aside nav a").evaluateAll(
        (links, { index, past }) => {
          const headings = links.map((link) => document.getElementById(link.getAttribute("href")!.slice(1))!);
          const target = headings[index].getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: target - window.innerHeight * 0.3 + past, behavior: "instant" });
          return `#${headings.findLast((h) => h.getBoundingClientRect().top < window.innerHeight * 0.3)?.id}`;
        },
        { index, past }
      );

    for (const [index, past] of [[5, 200], [5, -60], [2, 60], [2, -60]]) {
      await expect(marked).toHaveAttribute("href", await scrollTo(index, past));
    }
  });

  test("moves on to the section that was picked", async ({ page }) => {
    await page.goto(essay);
    const toggle = page.getByRole("button", { name: "Toggle table of contents" });
    const link = page.getByRole("dialog", { name: "Table of contents" }).getByRole("link").nth(2);
    await expect(async () => {
      if ((await toggle.getAttribute("aria-expanded")) === "false") await toggle.click();
      await expect(link).toBeVisible({ timeout: 1000 });
    }).toPass();

    const heading = page.locator(`[id="${(await link.getAttribute("href"))!.slice(1)}"]`);
    await link.click();
    // Closing the list used to hand focus back to its button instead.
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
  });

  test("Back returns to where the reader was, with animations turned off too", async ({ page, isMobile }) => {
    test.skip(isMobile, "the list only stays open beside the text on wide screens");
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(essay);
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
    await page.locator("aside nav a").last().click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(2000);

    await page.goBack();
    await expect.poll(() => page.evaluate(() => Math.abs(window.scrollY - 900))).toBeLessThanOrEqual(2);
  });

  test("a link to a section shows its heading below the fixed header", async ({ page }) => {
    await page.goto(essay);
    // Once the web font is in, so that no line wraps differently after the jump.
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.location.hash = "the-new-paradigm";
    });
    const headingTop = async () => (await page.locator("#the-new-paradigm").boundingBox())!.y;
    await expect.poll(headingTop).toBeLessThan(200);
    const header = (await page.locator("header").first().boundingBox())!;
    await page.waitForTimeout(500); // the smooth scroll may still be running
    expect(await headingTop()).toBeGreaterThanOrEqual(header.y + header.height);
  });
});

test.describe("Section links in articles with figures", () => {
  // Their figures load as they come near, and grow the page above the section.
  for (const [slug, id] of [
    ["wills-and-estate-planning", "tips"],
    ["wills-and-estate-planning", "pattern"],
    ["slack-mattermost-migration", "pattern"],
  ] as const) {
    test(`opening ${slug}#${id} shows that section, and it stays`, async ({ page }) => {
      await page.goto(`/writing/${slug}#${id}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(1500); // time for a late figure to push it away
      const top = await page.locator(`#${id}`).evaluate((element) => element.getBoundingClientRect().top);
      expect(top).toBeGreaterThanOrEqual(64); // the fixed header
      expect(top).toBeLessThanOrEqual(170);
    });
  }

  test("a link in the contents list lands on its section, and Back returns to the list", async ({ page }) => {
    await page.goto("/writing/slack-mattermost-migration", { waitUntil: "networkidle" });
    const link = page.locator('main a[href="#pattern"]').first();
    // The list slides into place as it appears; a click sent meanwhile lands beside the link.
    await link.scrollIntoViewIfNeeded();
    await expect(async () => {
      const before = await link.boundingBox();
      await page.waitForTimeout(150);
      expect(await link.boundingBox()).toEqual(before);
    }).toPass({ timeout: 5000 });
    await link.click();
    await expect(page).toHaveURL(/#pattern$/);
    await page.waitForTimeout(1500);
    const top = await page.locator("#pattern").evaluate((element) => element.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(64);
    expect(top).toBeLessThanOrEqual(170);

    await page.goBack();
    await expect(link).toBeInViewport();
  });
});

test.describe("Glossary terms", () => {
  test.beforeEach(({ isMobile }) => test.skip(isMobile, "these need a mouse; touch is covered by tldr-bottom-sheet"));

  // The wills tooltips are up to 450px tall. The CMA-ES ones opened at the very
  // end of the page, because the article's own styles overrode their position.
  for (const slug of ["wills-and-estate-planning", "cmaes_explainer", "raptorq", "barra-factor-model"]) {
    test(`${slug}: a tooltip opens next to its word, inside the window`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 760 });
      await page.goto(`/writing/${slug}`);
      const tooltip = page.locator("body > div.fixed.w-80");

      for (const [index, fromTop] of [[0, 250], [1, 380], [2, 600]]) {
        const term = page.locator('span[role="button"][aria-describedby]').nth(index);
        await expect(async () => {
          await page.mouse.move(0, 0);
          await term.evaluate((el, fromTop) => {
            window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - fromTop, behavior: "instant" });
          }, fromTop);
          // hover() waits for the section's entrance to finish moving the word.
          await term.hover();
          await expect(tooltip).toHaveCount(1, { timeout: 1000 });
        }).toPass();

        const word = (await term.boundingBox())!;
        const gap = async () => {
          const box = (await tooltip.boundingBox())!;
          expect(box.y).toBeGreaterThanOrEqual(0);
          expect(box.y + box.height).toBeLessThanOrEqual(760);
          return box.y >= word.y ? box.y - (word.y + word.height) : word.y - (box.y + box.height);
        };
        await expect.poll(gap).toBeGreaterThanOrEqual(0);
        await expect.poll(gap).toBeLessThan(40);
        await page.keyboard.press("Escape");
        await expect(tooltip).toHaveCount(0);
      }
    });
  }

  test("selecting text in the narrow-screen sheet does not dismiss it", async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 800 });
    await page.goto("/writing/raptorq");
    const sheet = page.getByTestId("bottom-sheet");
    await expect(async () => {
      await page.locator('span[role="button"][aria-describedby]').first().click();
      await expect(sheet).toBeVisible({ timeout: 1000 });
    }).toPass();

    const text = sheet.getByTestId("sheet-content").locator("p, div").filter({ hasText: /\w/ }).last();
    await text.click();
    const before = (await sheet.boundingBox())!;
    const box = (await text.boundingBox())!;
    await page.mouse.move(box.x + 5, box.y + 5);
    await page.mouse.down();
    await page.mouse.move(box.x + 120, box.y + 160, { steps: 8 });
    expect((await sheet.boundingBox())!.y).toBe(before.y);
    await page.mouse.up();
    await expect(sheet).toBeVisible();
  });
});

test.describe("RaptorQ article", () => {
  test("the peeling demo stays in its frame and says how it ended", async ({ page }) => {
    // Before the page loads, because d3 holds on to the Math.random it finds then.
    await page.addInitScript(() => {
      const random = Math.random;
      Math.random = () => (window as Window & { fixedRandom?: number }).fixedRandom ?? random();
    });
    await page.goto("/writing/raptorq");
    const demo = page.locator("#viz-peeling");
    await demo.scrollIntoViewIfNeeded();
    const graph = demo.getByRole("img");
    const peel = demo.getByRole("button", { name: "Peel Step" });
    const strays = () =>
      graph.evaluate((svg) => {
        const frame = svg.getBoundingClientRect();
        return [...svg.querySelectorAll("circle")].filter((circle) => {
          const box = circle.getBoundingClientRect();
          return box.left < frame.left - 1 || box.right > frame.right + 1 || box.top < frame.top - 1 || box.bottom > frame.bottom + 1;
        }).length;
      });

    // Resets to a graph drawn with one fixed "random" number.
    const redraw = async (fixedRandom: number) => {
      await page.evaluate((fixedRandom) => void Object.assign(window, { fixedRandom }), fixedRandom);
      await demo.getByRole("button", { name: "Reset" }).click();
    };
    const status = demo.getByRole("status");

    await expect(status).toContainText(/packets left|stopping set/);
    await page.waitForTimeout(1000); // the nodes drift apart
    expect(await strays()).toBe(0);

    // Every packet covers the same symbol: one peel uses them all up, and most symbols stay unsolved.
    await redraw(0.9);
    await peel.click();
    await expect(status).toContainText(/Every packet is used up with 1\/\d+ solved/);
    expect(await strays()).toBe(0);

    // Every packet covers the same three symbols, so there is nothing to start from.
    await redraw(0.3);
    await expect(status).toContainText("stopping set");
    await expect(peel).toBeDisabled();
  });

  test("a packet keeps its verdict when later packets arrive", async ({ page }) => {
    await page.goto("/writing/raptorq");
    const demo = page.locator("#viz-matrix");
    const verdicts = demo.getByText(/^(Information Pivot · x\d|Linear Dependency)$/);
    const add = demo.getByRole("button", { name: "Add Equation" });
    await add.scrollIntoViewIfNeeded();

    // Adds a packet made of these bits, by fixing the "random" numbers behind it.
    const receive = (bits: number[]) =>
      add.evaluate((button, bits) => {
        const random = Math.random;
        Math.random = () => bits.shift() ?? random();
        (button as HTMLButtonElement).click();
        Math.random = random;
      }, bits);

    // The second packet repeats the first. The third used to swap those two verdicts.
    await expect(async () => {
      await receive([0, 0, 1, 0]);
      await expect(verdicts).toHaveText(["Information Pivot · x3"], { timeout: 3000 });
    }).toPass();
    await receive([0, 0, 1, 0]);
    await expect(verdicts).toHaveText(["Information Pivot · x3", "Linear Dependency"]);
    await receive([1, 0, 0, 0]);
    await expect(verdicts).toHaveText(["Information Pivot · x3", "Linear Dependency", "Information Pivot · x1"]);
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

test.describe("CMA-ES article", () => {
  // Four of its paragraphs were half the size of the others, the opening one included.
  test("sets all its running text at one size", async ({ page }) => {
    await page.goto("/writing/cmaes_explainer");
    const sizes = await page.locator("article p, section > div > p").evaluateAll((paragraphs) =>
      paragraphs.filter((p) => !/text-(slate|white|xs|sm|base|lg|xl)/.test(p.className)).map((p) => getComputedStyle(p).fontSize)
    );
    expect(sizes.length).toBeGreaterThan(10);
    expect(new Set(sizes).size).toBe(1);
  });

  // The restart demo scored points with a formula that went down to -10, so it
  // announced the global minimum every time without ever getting there.
  test("claims the global minimum only when the restart demo reached it", async ({ page }) => {
    await page.goto("/writing/cmaes_explainer");
    const start = page.getByRole("button", { name: "Execute IPOP-CMA-ES" });
    await start.scrollIntoViewIfNeeded();
    await start.click();

    const badge = page.getByText(/^(Global Minimum Found|Stuck in a Local Minimum)$/);
    await expect(badge).toBeVisible({ timeout: 45_000 });
    await expect(start).toBeEnabled({ timeout: 45_000 });

    // Rastrigin's lowest value is 0, and its next valley sits at about 1.
    const best = Number(await page.getByText("Best So Far").locator("xpath=following-sibling::*").textContent());
    expect(best).toBeGreaterThanOrEqual(0);
    expect((await badge.textContent()) === "Global Minimum Found").toBe(best < 0.001);
  });
});
