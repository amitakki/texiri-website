import { expect, test } from "@playwright/test";

test.describe("with motion allowed", () => {
  test.use({ reducedMotion: "no-preference" });

  test("content below the fold fades in as it scrolls into view", async ({ page }) => {
    await page.goto("/about/");
    const heading = page.locator("#how-h");
    await expect(heading).toHaveClass(/reveal-armed/);
    await expect(heading).toHaveCSS("opacity", "0");
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toHaveClass(/reveal-in/);
    await expect(heading).toHaveCSS("opacity", "1");
  });

  // The carousel tests do not wait for the photos: preparing them on a fresh build can take longer than a card is shown.
  test("the home hero carousel rotates until it is paused", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const carousel = page.getByRole("region", { name: "Our SAP services" });
    await expect(carousel.getByRole("button", { name: "Show Project Systems" })).toHaveAttribute("aria-current", "true", { timeout: 13_000 });
    await carousel.getByRole("button", { name: "Pause rotation" }).click();
    await page.mouse.move(0, 0);
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await page.waitForTimeout(10_000);
    await expect(carousel.getByRole("button", { name: "Show Project Systems" })).toHaveAttribute("aria-current", "true");
  });

  test("the home hero pauses over its text, not over the bare background", async ({ page, isMobile }) => {
    test.skip(isMobile, "Hover needs a mouse, and on a phone the text covers the card.");
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const carousel = page.getByRole("region", { name: "Our SAP services" });
    const first = carousel.getByRole("button", { name: "Show RE-FX & Lease Accounting" });
    await carousel.getByRole("heading", { name: "RE-FX & Lease Accounting" }).hover();
    await page.waitForTimeout(10_000);
    await expect(first).toHaveAttribute("aria-current", "true");
    const box = (await carousel.boundingBox())!;
    await page.mouse.move(box.x + box.width - 40, box.y + 120);
    await expect(first).not.toHaveAttribute("aria-current", "true", { timeout: 10_000 });
  });

  test("two hero cards never show their text at the same time", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const overlap = await page.evaluate(async () => {
      const slides = [...document.querySelectorAll<HTMLElement>('[aria-roledescription="slide"]')];
      const shown = (el: HTMLElement) => { const s = getComputedStyle(el); return s.visibility === "visible" ? Number(s.opacity) : 0; };
      document.querySelector<HTMLElement>('[aria-label="Show Project Systems"]')!.click();
      const samples: number[][] = [];
      const end = performance.now() + 1200;
      while (performance.now() < end) {
        await new Promise(requestAnimationFrame);
        samples.push(slides.map(shown).filter((o) => o > 0.05));
      }
      return { most: Math.max(...samples.map((s) => s.length)), last: samples.at(-1) };
    });
    expect(overlap.most).toBe(1);
    expect(overlap.last).toEqual([1]);
  });

  test("numbers count up and end on the exact figure", async ({ page }) => {
    await page.goto("/migration/");
    const stats = page.getByRole("region", { name: "Data migration in numbers" }).locator("[data-count]");
    const before = await stats.allTextContents();
    await stats.last().scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);
    expect(await stats.allTextContents()).toEqual(before);
    expect(before).toEqual(["20,000+", "15+", "50M+", "120 TB", "99.9%"]);
  });

  test("scrolling through a page reveals everything and never makes it wider than the screen", async ({ page }) => {
    test.slow();
    for (const path of ["/", "/sap/re-fx/", "/migration/", "/2klicks/", "/about/", "/careers/", "/case-studies/", "/insights/re-fx-after-go-live/", "/ai-community/"]) {
      await page.goto(path);
      const widest = await page.evaluate(async () => {
        let over = 0;
        for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
          window.scrollTo({ top: y, behavior: "instant" });
          await new Promise((r) => setTimeout(r, 120));
          over = Math.max(over, document.documentElement.scrollWidth - document.documentElement.clientWidth);
        }
        window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
        return over;
      });
      expect(widest, path).toBe(0);
      await expect(page.locator(".reveal-armed:not(.reveal-in)"), path).toHaveCount(0);
    }
  });

  test("the hero is never hidden waiting for JavaScript", async ({ page }) => {
    await page.goto("/");
    const h1 = page.locator("h1");
    await expect(h1).not.toHaveClass(/reveal-armed/);
    await expect(h1).toHaveCSS("opacity", "1");
  });
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("nothing is hidden or animated", async ({ page }) => {
    await page.goto("/about/");
    await expect(page.locator(".reveal-armed")).toHaveCount(0);
    await expect(page.locator("h1")).toHaveCSS("animation-name", "none");
  });
});
