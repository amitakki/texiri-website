import { expect, test, type Page } from "@playwright/test";

// A slow connection shows the page before its JavaScript arrives. Whatever a visitor enters in that time must survive.

const EMAIL = "early.visitor@gmail.com";

/** Opens the page with every script held back. The returned function lets the scripts load. */
async function openWithoutScripts(page: Page, path: string) {
  let release = () => {};
  const released = new Promise<void>((resolve) => { release = resolve; });
  await page.route(/\.js(\?|$)/, async (route) => { await released; await route.continue(); });
  await page.goto(path, { waitUntil: "domcontentloaded" });
  return release;
}

/** Waits until React runs the form: only then does leaving the email field show the free-mail hint. */
async function expectEmailKeptOnceInteractive(page: Page) {
  const email = page.getByLabel("Work email");
  await expect(async () => {
    await expect(email).toHaveValue(EMAIL, { timeout: 250 });
    await email.focus();
    await email.blur();
    await expect(page.getByText("A work email helps us route your enquiry")).toBeVisible({ timeout: 250 });
  }).toPass({ timeout: 10_000 });
  await expect(email).toHaveValue(EMAIL);
}

for (const path of ["/contact/", "/2klicks/#demo"]) {
  test(`${path} keeps everything entered before the scripts load`, async ({ page }) => {
    const loadScripts = await openWithoutScripts(page, path);
    await page.getByLabel("Full name").fill("Early Visitor");
    await page.getByLabel("Work email").fill(EMAIL);
    await page.getByLabel("Company *").fill("Slow Connection Ltd");
    await page.getByLabel("Enquiry type").selectOption("Data migration (Syniti / BODS)");
    await page.getByLabel("Current system").selectOption({ index: 1 });
    const system = await page.getByLabel("Current system").inputValue();
    await page.getByLabel("Message").fill("Typed before the page was ready.");
    await page.getByLabel(/^I agree/).check();
    loadScripts();

    await expectEmailKeptOnceInteractive(page);
    await expect(page.getByLabel("Full name")).toHaveValue("Early Visitor");
    await expect(page.getByLabel("Company *")).toHaveValue("Slow Connection Ltd");
    await expect(page.getByLabel("Enquiry type")).toHaveValue("Data migration (Syniti / BODS)");
    await expect(page.getByLabel("Current system")).toHaveValue(system);
    await expect(page.getByLabel("Message")).toHaveValue("Typed before the page was ready.");
    await expect(page.getByLabel(/^I agree/)).toBeChecked();
  });
}

test("an offer link still prefills the fields the visitor has not filled in", async ({ page }) => {
  const loadScripts = await openWithoutScripts(page, "/contact/?type=refx&offer=refx-health-check");
  await page.getByLabel("Work email").fill(EMAIL);
  loadScripts();

  await expectEmailKeptOnceInteractive(page);
  await expect(page.locator("h1")).toHaveText("Tell us about the RE-FX system you want checked.");
  await expect(page.getByLabel("Enquiry type")).toHaveValue("RE-FX & lease accounting");
  await expect(page.getByLabel("Message")).toHaveValue("I'd like to book a RE-FX health check.");
});

test("an offer link does not overwrite the visitor's own type and message", async ({ page }) => {
  const loadScripts = await openWithoutScripts(page, "/contact/?type=refx&offer=refx-health-check");
  await page.getByLabel("Work email").fill(EMAIL);
  await page.getByLabel("Enquiry type").selectOption("Data migration (Syniti / BODS)");
  await page.getByLabel("Message").fill("My own words.");
  loadScripts();

  await expectEmailKeptOnceInteractive(page);
  await expect(page.locator("h1")).toHaveText("Tell us about the RE-FX system you want checked.");
  await expect(page.getByLabel("Enquiry type")).toHaveValue("Data migration (Syniti / BODS)");
  await expect(page.getByLabel("Message")).toHaveValue("My own words.");
});
