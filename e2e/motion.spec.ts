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

  test("the home hero carousel rotates until it is paused", async ({ page }) => {
    await page.goto("/");
    const carousel = page.getByRole("region", { name: "Our SAP services" });
    await expect(carousel.getByRole("button", { name: "Show Project Systems" })).toHaveAttribute("aria-current", "true", { timeout: 13_000 });
    await carousel.getByRole("button", { name: "Pause rotation" }).click();
    await page.mouse.move(0, 0);
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await page.waitForTimeout(10_000);
    await expect(carousel.getByRole("button", { name: "Show Project Systems" })).toHaveAttribute("aria-current", "true");
  });

  test("the home hero pauses over its text, not over the bare photo", async ({ page, isMobile }) => {
    test.skip(isMobile, "Hover needs a mouse, and on a phone the text covers the card.");
    await page.goto("/");
    const carousel = page.getByRole("region", { name: "Our SAP services" });
    const first = carousel.getByRole("button", { name: "Show RE-FX & Lease Accounting" });
    await carousel.getByRole("heading", { name: "RE-FX & Lease Accounting" }).hover();
    await page.waitForTimeout(10_000);
    await expect(first).toHaveAttribute("aria-current", "true");
    const box = (await carousel.boundingBox())!;
    await page.mouse.move(box.x + box.width - 40, box.y + 120);
    await expect(first).not.toHaveAttribute("aria-current", "true", { timeout: 10_000 });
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
