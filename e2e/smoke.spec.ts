import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/", "/sap/re-fx/", "/sap/project-systems/", "/sap/fico/", "/sap/support/", "/migration/", "/2klicks/", "/ai/",
  "/case-studies/", "/case-studies/retail-usa/", "/case-studies/utility-australia/", "/case-studies/telecom-refx-2klicks/",
  "/case-studies/singapore-re-classic-to-re-fx/", "/case-studies/oil-gas-eam/", "/ai-community/", "/ai-community/join/",
  "/about/", "/about/csr/", "/careers/", "/careers/apply/", "/careers/roles/re-fx-consultant/", "/careers/shambhavi-108/", "/contact/", "/legal/privacy/", "/legal/cookies/", "/legal/terms/",
  "/insights/", "/insights/ecc-2027-start-with-the-data/", "/insights/re-fx-after-go-live/", "/insights/re-fx-lease-sync-ai/",
];

for (const path of routes) {
  test(`${path} loads with one h1 and no serious accessibility violations`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);

    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
  });
}

test("pages fit the screen without sideways scrolling", async ({ page }) => {
  test.slow(); // Opens every page twice.
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of routes) {
      await page.goto(path);
      const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      expect(scroll, `${path} at ${width}px`).toBeLessThanOrEqual(client);
    }
  }
});

test("menu toggle and header CTA are fully on screen on small phones", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile header only");
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  for (const el of [page.getByRole("button", { name: "Open menu" }), page.getByRole("link", { name: "Talk to us" })]) {
    const box = (await el.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
});

test("founder photo is shown in the About leadership section", async ({ page }) => {
  await page.goto("/about/#leadership");
  const photo = page.getByRole("img", { name: /Muttu Sarashetti/ });
  await expect(photo).toBeVisible();
  expect(await photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
});

test("placeholder images are labelled as placeholders", async ({ page }) => {
  await page.goto("/careers/");
  await expect(page.getByText("PLACEHOLDER IMAGE").first()).toBeVisible();
});

test("link previews get the logo image without a redirect", async ({ page, request }) => {
  await page.goto("/");
  for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]', 'link[rel="icon"]', 'link[rel="apple-touch-icon"]']) {
    const url = new URL((await page.locator(selector).getAttribute(selector.startsWith("meta") ? "content" : "href"))!, "http://localhost");
    // Crawlers such as WhatsApp's don't reliably follow redirects, so the image must answer directly.
    const res = await request.get(url.pathname + url.search, { maxRedirects: 0 });
    expect(res.status(), selector).toBe(200);
    expect(res.headers()["content-type"], selector).toContain("image/png");
  }
});

test("previews are kept out of search engines", async ({ page, request }) => {
  const res = await page.goto("/");
  expect(res?.headers()["x-robots-tag"]).toContain("noindex");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
});

test("security headers are set", async ({ request }) => {
  const h = (await request.get("/")).headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
});

test("old URLs redirect straight to their new page", async ({ request }) => {
  for (const [from, to] of [
    // Old WordPress site
    ["/services/", "/"], ["/services/single-service/", "/sap/re-fx/"], ["/services/managed-services/", "/sap/support/"], ["/about/team/", "/about/#leadership"],
    ["/2klicks-create/", "/2klicks/"], ["/2klicks/create/", "/2klicks/"], ["/2klicks/update/", "/2klicks/"],
    // Specialist repositioning (Dec 2026)
    ["/sap/", "/"], ["/sap/consulting/", "/sap/re-fx/"], ["/sap/integration/", "/sap/support/"], ["/sap/btp/", "/sap/support/"], ["/sap/managed-services/", "/sap/support/"],
    ["/sap/data-migration/", "/migration/"], ["/ai-services/", "/ai/"], ["/ai-services/generative-ai/", "/ai/"], ["/industries/", "/case-studies/"],
    ["/about/leadership/", "/about/#leadership"], ["/insights/first-ai-use-case/", "/ai/"],
  ]) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(308);
    expect(res.headers().location).toBe(to);
  }
});

test("desktop SAP Expertise menu links to the module pages", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop navigation only");
  await page.goto("/contact/");
  await page.getByRole("button", { name: "SAP Expertise" }).click();
  const menu = page.getByRole("region", { name: "SAP Expertise", exact: true });
  for (const name of ["RE-FX & Lease Accounting", "Project Systems", "Finance (FICO)", "Support & extensions"]) await expect(menu.getByRole("link", { name })).toBeVisible();
  await menu.getByRole("link", { name: "Project Systems" }).click();
  await expect(page).toHaveURL(/\/sap\/project-systems\/$/);
});

test("mobile menu opens with focus inside and closes on Escape", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile navigation only");
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open menu" });
  await toggle.click();
  await expect(page.locator("#mobile-nav")).toBeVisible();
  await expect(page.locator("#mobile-nav :focus")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.locator("#mobile-nav")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});

test("AI for SAP breadcrumbs are readable on the navy hero", async ({ page }) => {
  await page.goto("/ai/");
  const current = page.getByRole("navigation", { name: "Breadcrumb" }).locator('[aria-current="page"]');
  await expect(current).toHaveCSS("color", "rgb(248, 250, 252)");
});

test("enquiry form shows errors and keeps what was typed", async ({ page }) => {
  await page.goto("/contact/?type=ai");
  await expect(page.getByLabel("Enquiry type")).toHaveValue("AI for SAP");
  await page.getByLabel("Full name *").fill("Asha Rao");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.locator("#f-email-error")).toContainText("valid email");
  await expect(page.getByLabel("Work email *")).toBeFocused();
  await expect(page.getByLabel("Full name *")).toHaveValue("Asha Rao");
});

test("enquiry form hints at, but accepts, personal email addresses", async ({ page }) => {
  await page.goto("/contact/");
  // The hint needs JavaScript, so try again if the field was filled in before it had loaded.
  await expect(async () => {
    await page.getByLabel("Work email *").fill("asha@gmail.com");
    await page.getByLabel("Work email *").focus();
    await page.getByLabel("Company *").focus();
    await expect(page.locator("#f-email-error")).toContainText("any address is fine", { timeout: 1000 });
  }).toPass();
});

test("unknown URLs get a branded 404 with ways forward", async ({ page }) => {
  const res = await page.goto("/no-such-page/");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("isn't here");
  await expect(page.getByRole("link", { name: "Go to the home page" })).toBeVisible();
  await expect(page.getByRole("link", { name: /^RE-FX & Lease Accounting →/ })).toBeVisible();
});

test("2Klicks sits under SAP Data Migration; AI Community sits under Company", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop navigation only");
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary" }).first();
  await expect(nav.getByRole("link", { name: "2Klicks", exact: true })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "AI for SAP" })).toBeVisible();
  await page.getByRole("button", { name: "SAP Data Migration", exact: true }).click();
  await expect(page.getByRole("region", { name: "SAP Data Migration", exact: true }).getByRole("link", { name: /2Klicks/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Company" }).click();
  await expect(page.getByRole("region", { name: "Company", exact: true }).getByRole("link", { name: /AI Community/ })).toBeVisible();
});

test("community breadcrumbs do not route through AI for SAP", async ({ page }) => {
  await page.goto("/ai-community/");
  const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(crumbs).toContainText("AI Community");
  await expect(crumbs).not.toContainText("AI for SAP");
});

test("there is no sticky bottom CTA bar", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("div.sticky.bottom-0")).toHaveCount(0);
});

test("enquiry form does not require a role", async ({ page }) => {
  await page.goto("/contact/");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.locator("#f-role-error")).toHaveText("");
});

test("home page is not described as founder-led or patented, and links the three modules", async ({ page }) => {
  await page.goto("/");
  const main = page.locator("main");
  await expect(main).not.toContainText(/founder-led/i);
  await expect(main).not.toContainText(/patent/i);
  await expect(main).not.toContainText(/5 continents|five continents|Fortune 500|round-the-clock/i);
  for (const href of ["/sap/re-fx/", "/sap/project-systems/", "/sap/fico/"]) await expect(main.locator(`a[href="${href}"]:visible`).first()).toBeVisible();
});

test("home hero has a card with stats for each service", async ({ page }) => {
  await page.goto("/");
  const carousel = page.getByRole("region", { name: "Our SAP services" });
  await expect(carousel.locator('[aria-roledescription="slide"]')).toHaveCount(4);
  await carousel.getByRole("button", { name: "Show SAP Data Migration Expertise" }).click();
  const card = carousel.getByRole("group", { name: /^4 of 4/ });
  await expect(card).not.toHaveAttribute("inert");
  await expect(carousel.locator('[aria-roledescription="slide"][inert]')).toHaveCount(3);
  await expect(card.getByRole("heading", { name: "SAP Data Migration Expertise" })).toBeVisible();
  await expect(card).toContainText("SAP BODS | Syniti ADM | Syniti ADMM | SAP Migration Cockpit");
});

test("each home hero card has a panel marked as illustrative, shown on wide screens only", async ({ page, isMobile }) => {
  await page.goto("/");
  const slides = page.getByRole("region", { name: "Our SAP services" }).locator('[aria-roledescription="slide"]');
  await expect(slides).toHaveCount(4);
  for (const slide of await slides.all()) await expect(slide.locator("figcaption")).toContainText("Illustrative");
  await expect(slides.first().locator("figure")).toBeVisible({ visible: !isMobile });
});

test("the home page counts down to the end of ECC mainstream maintenance", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-12-01T12:00:00Z"));
  await page.goto("/");
  await expect(page.getByText("30 days left")).toBeVisible();
  await page.clock.setFixedTime(new Date("2028-01-02T12:00:00Z"));
  await page.reload();
  await expect(page.getByText("31 Dec 2027", { exact: true })).toBeVisible();
  await expect(page.getByText(/days? left/)).toHaveCount(0);
});

test("the founder is mentioned only in About leadership", async ({ page }) => {
  for (const path of ["/", "/sap/re-fx/", "/insights/re-fx-after-go-live/"]) {
    await page.goto(path);
    await expect(page.locator("main")).not.toContainText(/founder|Muttu|17,000/i);
  }
});

test("About lists the founder and the CRO", async ({ page }) => {
  await page.goto("/about/");
  await expect(page.getByRole("heading", { level: 3, name: "Muttu Sarashetti" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "Santosh S Angadi" })).toBeVisible();
});

test("offer buttons open the enquiry form with the type and message filled in", async ({ page }) => {
  await page.goto("/sap/re-fx/");
  await page.getByRole("link", { name: "Book a RE-FX health check" }).first().click();
  await expect(page).toHaveURL(/\/contact\/\?type=refx&offer=refx-health-check/);
  await expect(page.getByLabel("Enquiry type")).toHaveValue("RE-FX & lease accounting");
  await expect(page.getByLabel(/message/i)).toHaveValue(/RE-FX health check/);
});

test("enquiry type must be chosen when the form opens without one", async ({ page }) => {
  await page.goto("/contact/");
  await expect(page.getByLabel("Enquiry type")).toHaveValue("");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.locator("#f-type-error")).toContainText("Choose what your enquiry is about");
});

test("old /sap/consulting/ anchors land on the matching module page", async ({ page }) => {
  await page.goto("/sap/consulting/#eam");
  await expect(page).toHaveURL(/\/sap\/project-systems\/$/);
  await page.goto("/sap/consulting/#finance");
  await expect(page).toHaveURL(/\/sap\/fico\/$/);
});

test("the unlisted oil & gas case study is reachable but not listed or indexed", async ({ page }) => {
  await page.goto("/case-studies/");
  await expect(page.locator('main a[href="/case-studies/oil-gas-eam/"]')).toHaveCount(0);
  await page.goto("/case-studies/oil-gas-eam/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("case-study filter narrows the list", async ({ page }) => {
  await page.goto("/case-studies/");
  const cards = page.locator('main a[href^="/case-studies/"]');
  const all = await cards.count();
  await page.getByRole("button", { name: "PS", exact: true }).click();
  await expect(page.getByRole("button", { name: "PS", exact: true })).toHaveAttribute("aria-pressed", "true");
  expect(await cards.count()).toBeLessThan(all);
});

test("2Klicks module tabs work from the keyboard", async ({ page }) => {
  await page.goto("/2klicks/");
  const first = page.getByRole("tab").first();
  await first.focus();
  await page.keyboard.press("ArrowRight");
  const second = page.getByRole("tab").nth(1);
  await expect(second).toBeFocused();
  await expect(second).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toBeVisible();
});

test("the contact headline matches the button that opened it", async ({ page }) => {
  const cases = [
    ["/contact/", "Tell us about your RE-FX, PS or FICO landscape."],
    ["/contact/?type=migration&offer=migration-assessment", "Tell us about your migration to S/4HANA."],
    ["/contact/?type=refx&offer=refx-health-check", "Tell us about the RE-FX system you want checked."],
    ["/contact/?type=ai", "Tell us which SAP work you want AI to help with."],
    ["/contact/?topic=expert", "Talk to an SAP expert."],
    ["/contact/?topic=partner", "Partner with us on a community initiative."],
  ];
  for (const [path, headline] of cases) {
    await page.goto(path);
    await expect(page.locator("h1")).toHaveText(headline);
  }
});

test("service pages open with their own illustrative panel on wide screens", async ({ page, isMobile }) => {
  for (const [path, title] of [["/sap/re-fx/", "Office lease 4711"], ["/sap/project-systems/", "Office refit P-1000"], ["/sap/fico/", "Period 12 postings"], ["/migration/", "ECC to S/4HANA"]]) {
    await page.goto(path);
    const panel = page.locator("main section").first().locator("figure");
    await expect(panel.locator("figcaption")).toContainText(title);
    await expect(panel.locator("figcaption")).toContainText("Illustrative");
    await expect(panel).toBeVisible({ visible: !isMobile });
  }
  // No product mock-up in the 2Klicks hero (content decision K7).
  await page.goto("/2klicks/");
  await expect(page.locator("main section").first().locator("figure")).toHaveCount(0);
});

test("module pages link to the other two modules and to migration", async ({ page }) => {
  const modules = ["/sap/re-fx/", "/sap/project-systems/", "/sap/fico/"];
  for (const path of modules) {
    await page.goto(path);
    const related = page.getByRole("region", { name: "Related" });
    for (const href of [...modules.filter((m) => m !== path), "/migration/"]) await expect(related.locator(`a[href="${href}"]`)).toBeVisible();
    await expect(related.locator(`a[href="${path}"]`)).toHaveCount(0);
  }
});

test("the services list folds on phones and is fully shown on wide screens", async ({ page, isMobile }) => {
  await page.goto("/sap/re-fx/");
  const list = page.getByRole("list", { name: "What we do" });
  const text = list.getByText("Implementation and migration to SAP Cloud for Real Estate");
  await expect(list.getByText("Business entities, buildings, properties")).toBeVisible();
  await expect(text).toBeVisible({ visible: !isMobile });
  if (!isMobile) return;
  await list.getByRole("heading", { name: "C4RE" }).click();
  await expect(text).toBeVisible();
});

test("the 2Klicks comparison folds on phones", async ({ page, isMobile }) => {
  await page.goto("/2klicks/");
  const cell = page.getByText("Activate or deactivate in bulk").last();
  await expect(cell).toBeVisible({ visible: !isMobile });
  if (!isMobile) return;
  await page.getByRole("button", { name: "Mass activation / deactivation" }).click();
  await expect(cell).toBeVisible();
});

test("a link to a section still lands on it when lists above have folded", async ({ page }) => {
  await page.goto("/2klicks/#demo");
  await expect(page.locator("#demo-h")).toBeInViewport();
});

test("every image on the service and case-study pages loads", async ({ page }) => {
  for (const path of ["/", "/sap/re-fx/", "/sap/project-systems/", "/sap/fico/", "/sap/support/", "/migration/", "/2klicks/", "/case-studies/", "/case-studies/singapore-re-classic-to-re-fx/"]) {
    await page.goto(path);
    for (const img of await page.locator("main img:visible").all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { message: `${path} ${await img.getAttribute("src")}` }).toBe(true);
    }
  }
});
