import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("articles and legal pages list their sections, folded on phones", async ({ page, isMobile }) => {
  for (const [path, headings] of [["/insights/re-fx-after-go-live/", 6], ["/insights/ecc-2027-start-with-the-data/", 6], ["/insights/re-fx-lease-sync-ai/", 5], ["/legal/privacy/", 12]] as const) {
    await page.goto(path);
    const nav = page.getByRole("navigation", { name: "On this page" });
    const links = nav.getByRole("link");
    if (isMobile) {
      await expect(links, path).toHaveCount(0);
      await nav.locator("summary").click();
    }
    await expect(links, path).toHaveCount(headings);
    for (const href of await links.evaluateAll((all) => all.map((a) => a.getAttribute("href")!))) await expect(page.locator(href), `${path}${href}`).toHaveCount(1);
    // The section lands below the sticky header, not behind it.
    const last = links.last();
    const target = page.locator((await last.getAttribute("href"))!);
    await last.click();
    await expect(target).toBeInViewport();
    await expect.poll(async () => (await target.boundingBox())!.y).toBeGreaterThan((await page.locator("header").first().boundingBox())!.height - 1);
  }
});

test("CSR photos open larger, step with the arrow keys and give focus back", async ({ page }) => {
  await page.goto("/about/csr/");
  const first = page.getByRole("button", { name: "Enlarge photo 1 of 3" }).first();
  const viewer = page.getByRole("dialog");
  await expect(async () => {
    await first.click({ timeout: 1000 });
    await expect(viewer).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(viewer.getByText("Photo 1 of 3")).toBeVisible();
  await expect(viewer.getByRole("img")).toHaveJSProperty("complete", true);
  expect((await new AxeBuilder({ page }).include("dialog[open]").analyze()).violations).toEqual([]);
  await viewer.getByRole("button", { name: "Next photo" }).click();
  await expect(viewer.getByText("Photo 2 of 3")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(viewer.getByText("Photo 3 of 3")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(first).toBeFocused();
});

test("case studies link to their services and the other case studies", async ({ page }) => {
  await page.goto("/case-studies/retail-usa/");
  const related = page.getByRole("region", { name: "Related" });
  await expect(related.locator('a[href="/sap/re-fx/"]')).toBeVisible();
  await expect(related.locator('a[href^="/case-studies/"]')).toHaveCount(3);
  await expect(related.locator('a[href="/case-studies/retail-usa/"]')).toHaveCount(0);
});

test("the community page shows who it is for, and every path leads to the Join page", async ({ page }) => {
  await page.goto("/ai-community/");
  await expect(page.getByRole("list", { name: "Who the community is for" }).getByRole("listitem")).toHaveText(["Students", "Working professionals", "Developers", "Educators", "Entrepreneurs", "The AI-curious"]);
  const paths = page.getByRole("region", { name: "Start where you are" }).getByRole("link", { name: /Start this path/ });
  await expect(paths).toHaveCount(3);
  await paths.first().click();
  await expect(page).toHaveURL(/\/ai-community\/join\/$/);
  await expect(page.getByRole("button", { name: "Count me in" })).toBeVisible();
});

test("Shambhavi 108 explains the programme and leads to its form", async ({ page }) => {
  await page.goto("/careers/shambhavi-108/");
  await expect(page.getByRole("list", { name: "How a career restarts" }).getByRole("listitem")).toHaveText(["Work", "Career break", "SAP training", "A path to a job"]);
  for (const name of ["Who it's for", "What it asks of you", "What happens after"]) await expect(page.getByRole("region", { name: "How it works" }).getByRole("heading", { name })).toBeVisible();
  await page.getByRole("link", { name: "Register for Shambhavi 108" }).click();
  await expect(page.getByRole("heading", { name: "Tell us about yourself" })).toBeInViewport();
  await expect(page.getByRole("heading", { name: "About you", exact: true })).toBeVisible();
});

test.describe("home hero photos", () => {
  test.use({ reducedMotion: "no-preference" });

  test("move slowly on wide screens until paused, and stand still on phones", async ({ page, isMobile }) => {
    await page.goto("/");
    const carousel = page.getByRole("region", { name: "Our SAP services" });
    const photo = carousel.locator("img[src*='re-fx']").first();
    await expect(photo).toHaveCSS("animation-name", isMobile ? "none" : "hero-zoom");
    await expect(carousel.locator("img[src*='hero']")).toHaveCount(4);
    if (isMobile) return;
    await expect(photo).toHaveCSS("animation-play-state", "running");
    await carousel.getByRole("button", { name: "Pause rotation" }).click();
    await expect(photo).toHaveCSS("animation-play-state", "paused");
  });
});

test("service pages show the same figures as their home hero card", async ({ page }) => {
  for (const [path, name, stats] of [
    ["/sap/re-fx/", "SAP RE-FX in numbers", ["100,000+", "10,000+", "12+"]],
    ["/sap/project-systems/", "SAP Project Systems in numbers", ["20,000+", "5,000+", "8+"]],
    ["/sap/fico/", "SAP FICO in numbers", ["100%", "2M+", "10+"]],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("region", { name }).locator("dd")).toHaveText([...stats]);
  }
});
