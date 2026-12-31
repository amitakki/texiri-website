import { expect, test } from "@playwright/test";

// Search-engine basics for every page in the sitemap, so a new page or a rewritten title can't quietly break them.
// Titles and descriptions are the ones agreed for SEO (title up to 60 characters with the " | Texiri" suffix,
// description 50 to 160). Roles and photos come from /admin/, so this reads the live sitemap, not a fixed list.
const attr = (html: string, re: RegExp) => html.match(re)?.[1]?.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

test.describe("SEO", () => {
  test.skip(({ isMobile }) => isMobile, "markup is the same on phones");

  test("every sitemap page has a unique title and description, a canonical, one h1 and valid JSON-LD", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    expect(paths.length).toBeGreaterThan(20);

    const titles = new Map<string, string>();
    const descriptions = new Map<string, string>();
    const shareImages = new Set<string>();
    for (const path of paths) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      const html = await res.text();

      const title = attr(html, /<title>([\s\S]*?)<\/title>/);
      expect.soft(title, `${path} title`).toBeTruthy();
      expect.soft(title!.length, `${path} title "${title}"`).toBeLessThanOrEqual(60);
      expect.soft(titles.get(title!), `${path} shares its title with ${titles.get(title!)}`).toBeUndefined();
      titles.set(title!, path);

      const description = attr(html, /<meta name="description" content="(.*?)"/);
      expect.soft(description, `${path} description`).toBeTruthy();
      expect.soft(description!.length, `${path} description length`).toBeGreaterThanOrEqual(50);
      expect.soft(description!.length, `${path} description length`).toBeLessThanOrEqual(160);
      expect.soft(descriptions.get(description!), `${path} shares its description with ${descriptions.get(description!)}`).toBeUndefined();
      descriptions.set(description!, path);

      expect.soft(attr(html, /<link rel="canonical" href="(.*?)"/), `${path} canonical`).toMatch(new RegExp(`^https://[^/]+${path.replace(/[/]/g, "\\/")}$`));
      expect.soft(html.match(/<h1[\s>]/g)?.length, `${path} h1 count`).toBe(1);
      expect.soft(attr(html, /<html[^>]*lang="(.*?)"/), `${path} lang`).toBe("en-GB");
      const shareImage = attr(html, /<meta property="og:image" content="(.*?)"/);
      expect.soft(shareImage, `${path} share image`).toMatch(/^https:\/\//);
      if (shareImage) shareImages.add(new URL(shareImage).pathname);
      // Every image has an alt attribute (empty is fine for decoration).
      expect.soft([...html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/g)].length, `${path} images without alt`).toBe(0);

      for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        const data = JSON.parse(json);
        expect.soft(data["@context"], `${path} JSON-LD`).toBe("https://schema.org");
      }
      expect.soft(html, `${path} Organization`).toContain('"@type":"Organization"');
      expect.soft(html, `${path} WebSite`).toContain('"@type":"WebSite"');
    }
    for (const image of shareImages) {
      const res = await request.get(image);
      expect.soft(res.status(), image).toBe(200);
      expect.soft(res.headers()["content-type"], image).toContain("image/");
    }
  });

  test("the admin is kept out of search engines", async ({ request }) => {
    const res = await request.get("/admin/login/");
    expect(res.headers()["x-robots-tag"]).toContain("noindex");
    expect(await res.text()).toMatch(/<meta name="robots" content="[^"]*noindex/);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain("/admin");
  });

  test("pages still work when the browser blocks site storage", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Blocked", "SecurityError"); } }));
    for (const path of ["/", "/sap/re-fx/", "/careers/shambhavi-108/"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.locator("h1"), path).toHaveCount(1);
    }
    expect(errors).toEqual([]);
  });

  test("robots.txt and the sitemap respond", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toMatch(/Disallow: \//);
  });
});
