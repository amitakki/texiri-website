import { rm } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

// Runs in the "admin" project after the other specs (playwright.config.ts): it publishes photos, which changes the
// public pages, and restores the built-in photos before and after. Storage: the local driver in .data-e2e.
const PASSWORD = "e2e-admin-password";
const DATA_DIR = ".data-e2e";

// Each test uploads several 2400×1800 photos, which the browser resizes and re-encodes first.
test.describe.configure({ mode: "serial", timeout: 180_000 });

/** A landscape JPEG of the given colour, standing in for a camera photo. */
async function fixture(name: string, hue: number, width = 2400, height = 1800) {
  const buffer = await sharp({ create: { width, height, channels: 3, background: { r: (hue * 37) % 255, g: (hue * 91) % 255, b: (hue * 53) % 255 } } }).jpeg().toBuffer();
  return { name, mimeType: "image/jpeg", buffer };
}
const fixtures = (prefix: string, count: number, from = 0) => Promise.all(Array.from({ length: count }, (_, i) => fixture(`${prefix}-${i + 1}.jpg`, from + i + 1)));

async function signIn(page: Page) {
  await page.goto("/admin/login/");
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  // The login page has the same heading, so wait for something only the signed-in page has.
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
}

async function publish(page: Page) {
  const button = page.getByRole("button", { name: "Publish changes" });
  await expect(button).toBeEnabled();
  await button.click();
  await expect(page.getByText("Published. The website shows the changes within a few seconds.")).toBeVisible();
}

/** Back to the built-in photos: publish them over whatever is stored, then remove the stored files. */
async function resetPhotos(page: Page) {
  await rm(DATA_DIR, { recursive: true, force: true });
  await signIn(page);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await publish(page);
  await rm(DATA_DIR, { recursive: true, force: true });
  // The first visit after a publish can still get the previous page while it is rebuilt: visit each page the admin
  // changes until the built-in photos are back, so later test runs start from them.
  await expectOnPage(page, "/careers/", async () => (await page.getByText("PLACEHOLDER IMAGE").count()) > 0);
  for (const path of ["/about/", "/contact/", "/careers/shambhavi-108/"]) {
    await expectOnPage(page, path, async () => (await page.getByText(/PLACEHOLDER/).count()) > 0);
  }
  await expectOnPage(page, "/about/csr/", async () => (await page.getByText("EXAMPLE EVENT").count()) > 0);
}

/** The public page updates after a publish; the first request may still get the previous version. */
async function expectOnPage(page: Page, path: string, check: () => Promise<boolean>) {
  await expect.poll(async () => { await page.goto(path); return check(); }, { timeout: 20_000 }).toBe(true);
}

let page: Page;
test.beforeAll(async ({ browser }) => {
  // A context of our own (axe needs one), shared by the serial tests so the sign-in carries over.
  page = await (await browser.newContext()).newPage();
  page.on("dialog", (d) => d.accept());
  await resetPhotos(page);
  await page.context().clearCookies();
});
test.afterAll(async () => {
  await resetPhotos(page);
  await page.context().close();
});

test("signed-out visitors are sent to the login, which is not indexed", async () => {
  const res = await page.goto("/admin/");
  expect(new URL(page.url()).pathname).toBe("/admin/login/");
  expect(res?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  const upload = await page.request.post("/admin/api/upload/", { multipart: { section: "life" } });
  expect(upload.status()).toBe(401);
});

test("a wrong password is refused, the right one signs in", async () => {
  await page.goto("/admin/login/");
  await page.getByLabel("Password").fill("not the password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("#login-error")).toHaveText("That password isn't right.");
  await signIn(page);
});

test("the Publish and Discard bar stays on screen while scrolling", async () => {
  await page.goto("/admin/");
  for (const y of [0, 2500, 100_000]) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await expect(page.getByRole("button", { name: "Publish changes" })).toBeInViewport();
    await expect(page.getByRole("button", { name: "Discard changes" })).toBeInViewport();
  }
});

test("Life at Texiri: up to 4 photos per slot, shown as a carousel on Careers", async () => {
  await page.goto("/admin/");
  const slot = page.getByRole("article", { name: "Slot 2: Festival celebrations" });
  await page.getByLabel("Add photos to Slot 2", { exact: true }).setInputFiles(await fixtures("festival", 3));
  await expect(page.getByText("3 photos uploaded.")).toBeVisible({ timeout: 60_000 });
  await expect(slot.getByText("Placeholder illustration:")).toHaveCount(0);
  // A slot takes at most 4 photos.
  await page.getByLabel("Add photos to Slot 2", { exact: true }).setInputFiles(await fixtures("festival-more", 2, 10));
  await expect(page.getByText(/Only 1 more photo fit here, so 1 file was not uploaded/)).toBeVisible({ timeout: 60_000 });
  await expect(slot.getByText("4 of 4 photos")).toBeVisible();
  await expect(page.getByLabel("Add photos to Slot 2", { exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Remove Slot 2, photo 4" }).click();
  await expect(slot.getByText("3 of 4 photos")).toBeVisible();
  // Replace stays available on real photos; reorder within the slot.
  await page.getByLabel("Replace Slot 2, photo 2", { exact: true }).setInputFiles(await fixture("festival-2b.jpg", 20));
  await expect(page.getByText("1 photo uploaded.")).toBeVisible({ timeout: 60_000 });
  await page.getByRole("button", { name: "Move Slot 2, photo 3 earlier" }).click();
  // Photos in a slot have no caption fields of their own: only consent.
  for (let i = 1; i <= 3; i++) {
    const card = slot.getByRole("listitem", { name: `Slot 2, photo ${i}` });
    await expect(card.getByLabel("Caption")).toHaveCount(0);
    await card.getByRole("checkbox").check();
  }
  await publish(page);

  await expectOnPage(page, "/careers/", async () => (await page.getByRole("region", { name: "Festival celebrations" }).count()) === 1);
  const carousel = page.getByRole("region", { name: "Festival celebrations" });
  await expect(carousel.getByRole("img")).toHaveCount(3);
  await expect(carousel.getByRole("img", { name: "Festival celebrations, photo 2 of 3" })).toHaveCount(1);
  await expect(carousel.getByText("Photo 1 of 3")).toBeAttached();
  await carousel.getByRole("button", { name: "Next photo: Festival celebrations" }).click();
  await expect(carousel.getByText("Photo 2 of 3")).toBeAttached();
  // The other five slots still show their placeholders.
  await expect(page.getByText("PLACEHOLDER IMAGE").first()).toBeVisible();
});

test("office: a carousel with its caption on About and Contact", async () => {
  await page.goto("/admin/");
  const office = page.locator("section", { has: page.locator("#office-h") });
  await page.getByLabel("Add photos to Office building", { exact: true }).setInputFiles(await fixtures("office", 2, 30));
  await expect(page.getByText("2 photos uploaded.")).toBeVisible({ timeout: 60_000 });
  await office.getByLabel("Office building: caption").fill("Our office in Vijayapura");
  for (let i = 1; i <= 2; i++) await office.getByRole("listitem", { name: `Office building, photo ${i}` }).getByRole("checkbox").check();
  await publish(page);

  for (const path of ["/contact/", "/about/"]) {
    await expectOnPage(page, path, async () => (await page.getByRole("region", { name: "Our office in Vijayapura" }).count()) === 1);
    await expect(page.getByRole("img", { name: "Our office in Vijayapura, photo 1 of 2" })).toHaveCount(1);
    await expect(page.locator("figcaption", { hasText: "Our office in Vijayapura" })).toBeVisible();
  }
});

test("CSR: a real event with 3 photos makes the CSR page go live", async () => {
  await page.goto("/admin/");
  const examples = page.getByRole("button", { name: "Delete example" });
  while ((await examples.count()) > 0) await examples.first().click();
  await page.getByRole("button", { name: "+ Add event" }).click();
  const ev = page.getByRole("article", { name: "CSR event: New event" });
  await ev.getByLabel("Title").fill("School kits for Vijayapura pupils");
  const named = page.getByRole("article", { name: "CSR event: School kits for Vijayapura pupils" });
  await named.getByLabel("Date").fill("2026-11-14");
  await named.getByLabel("Place").fill("Vijayapura");
  await named.getByLabel(/Summary/).fill("Volunteers handed out school kits and ran a computer class.");
  await named.getByLabel("Show on the site").check();
  await expect(page.getByText(/Needs at least 3 photos to be shown/)).toBeAttached();
  await named.locator('input[type="file"]').setInputFiles(await fixtures("csr", 3, 40));
  await expect(page.getByText("3 photos uploaded.")).toBeVisible({ timeout: 60_000 });
  // CSR photos have no caption or alt text fields: only consent. The event describes them.
  for (let i = 1; i <= 3; i++) {
    const card = named.getByRole("listitem", { name: `School kits for Vijayapura pupils, photo ${i}` });
    await expect(card.getByLabel("Caption")).toHaveCount(0);
    await card.getByRole("checkbox").check();
  }
  await publish(page);

  await expectOnPage(page, "/about/csr/", async () => (await page.getByRole("heading", { name: "School kits for Vijayapura pupils" }).count()) === 1);
  await expect(page.getByText("14 November 2026")).toBeVisible();
  await expect(page.getByRole("img", { name: "School kits for Vijayapura pupils, 14 November 2026, photo 2 of 3" })).toHaveCount(1);
  await expect(page.getByText("EXAMPLE EVENT")).toHaveCount(0);
});

test("settings: validated, saved without a deployment, secrets never sent back", async () => {
  await page.goto("/admin/");
  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Settings" })).toBeVisible();
  const careers = page.getByLabel("Shambhavi 108 applications go to");
  const secret = page.getByLabel("Sheet shared secret");

  await careers.fill("not-an-email");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText("Nothing was saved: fix the fields marked below.")).toBeVisible();
  await expect(careers).toHaveValue("not-an-email");

  const secretValue = "e2e-sheet-secret-0123456789abcd";
  await careers.fill("careers-e2e@texiri.com");
  await secret.fill(secretValue);
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText("Saved. The new settings are in use now.")).toBeVisible();
  await expect(careers).toHaveValue("careers-e2e@texiri.com");
  await expect(secret).toHaveValue("");
  await expect(secret).toHaveAttribute("placeholder", /ends in …abcd/);
  expect(await page.content()).not.toContain(secretValue);

  // A public setting reaches the live pages without a new build: Cloudflare's always-pass test site key.
  const testSiteKey = "1x00000000000000000000AA";
  const googleCode = "e2e-google-verification-0123456789";
  await page.getByLabel("Turnstile site key").fill(testSiteKey);
  await page.getByLabel("Google Search Console code").fill(googleCode);
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText("Saved. The new settings are in use now.")).toBeVisible();
  await expectOnPage(page, "/contact/", async () => (await page.content()).includes(testSiteKey));
  await expect(page.locator('meta[name="google-site-verification"]')).toHaveAttribute("content", googleCode);
  await page.goto("/admin/?tab=settings");

  // Remove the saved values again, so later runs start clean.
  for (const box of await page.getByLabel("Remove the saved value").all()) await box.check();
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText("Saved. The new settings are in use now.")).toBeVisible();
  await expect(secret).toHaveAttribute("placeholder", /Not set/);
  await expect(page.getByLabel("Remove the saved value")).toHaveCount(0);
  await expectOnPage(page, "/contact/", async () => !(await page.content()).includes(testSiteKey));
});

test("the admin pages have no serious accessibility violations", async () => {
  for (const path of ["/admin/", "/admin/?tab=settings", "/admin/?tab=jobs", "/admin/?tab=jobs&edit=new", "/admin/login/"]) {
    if (path === "/admin/login/") await page.context().clearCookies();
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
  }
});

// ── Job openings (/admin/?tab=jobs) ──────────────────────────────────────────────────────────────────────────────
// Each test undoes its own changes, so the built-in roles are listed again at the end.

const pdf = (name = "cv.pdf", size = 2000) => ({ name, mimeType: "application/pdf", buffer: Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(size)]) });
const rolesTab = async () => {
  await page.goto("/admin/?tab=jobs");
  // The accessibility test above ends signed out.
  if (new URL(page.url()).pathname === "/admin/login/") {
    await signIn(page);
    await page.goto("/admin/?tab=jobs");
  }
  await expect(page.getByRole("heading", { level: 2, name: "Job openings" })).toBeVisible();
  // The buttons need React (confirm dialogs, messages): wait until the page has hydrated.
  await page.waitForLoadState("networkidle");
};
const expectRedirectToCareers = (path: string) =>
  expectOnPage(page, path, async () => new URL(page.url()).pathname === "/careers/");

test("roles: add, apply, rename, hide and delete; the Careers pages follow", async () => {
  await rolesTab();
  await page.getByRole("link", { name: "Add job opening" }).click();
  await page.locator("#role-title").fill("E2E Test Engineer");
  await page.locator("#role-teamId").selectOption({ label: "AI" });
  await page.locator("#role-employmentType").selectOption({ label: "Contract" });
  await page.getByRole("checkbox", { name: "Navi Mumbai" }).uncheck();
  await page.getByRole("checkbox", { name: "Remote" }).check();
  await page.locator("#role-exp").fill("2+ years with Playwright");
  await page.locator("#role-openings").fill("2");
  await page.locator("#role-closingDate").fill("2027-01-31");
  await page.locator("#role-summary").fill("Keep the website honest with end-to-end tests.");
  await page.locator("#role-skills").fill("TypeScript, Playwright");
  await page.locator("#role-description").fill("You will write tests.\n\nYou bring:\n- Patience\n- Curiosity");
  await page.getByRole("button", { name: "Add job opening" }).click();
  await expect(page.getByText("Job opening added.")).toBeVisible();

  // Newest first on the Careers page.
  await expectOnPage(page, "/careers/", async () => (await page.getByText("7 open roles").count()) === 1);
  await expect(page.locator("#roles summary").first()).toContainText("E2E Test Engineer");

  // Its own page: details, description, Google Jobs data, and an accessible form.
  await expectOnPage(page, "/careers/roles/e2e-test-engineer/", async () => (await page.locator("h1").textContent()) === "E2E Test Engineer");
  await expect(page.getByText("Vijayapura or Remote").first()).toBeVisible();
  await expect(page.getByText("31 Jan 2027")).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Curiosity" })).toBeVisible();
  const posting = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t)).find((j) => j["@type"] === "JobPosting");
  expect(posting).toMatchObject({ title: "E2E Test Engineer", employmentType: "CONTRACTOR", totalJobOpenings: 2, jobLocationType: "TELECOMMUTE" });
  expect(posting.jobLocation).toHaveLength(1);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);

  // The form checks the CV in the browser, then the server checks everything again.
  const form = page.getByRole("form", { name: "Apply for E2E Test Engineer" });
  await form.getByLabel("Full name").fill("Asha Rao");
  await form.getByLabel("Email").fill("asha@example.com");
  await form.getByLabel("Phone").fill("+91 98765 43210");
  await form.getByLabel("Current city").fill("Pune");
  await form.getByRole("checkbox", { name: "Remote" }).check();
  await expect(form.getByRole("checkbox", { name: "Navi Mumbai" })).toHaveCount(0);
  await form.getByLabel("Total experience, in years").fill("3");
  await form.getByLabel("Notice period").fill("30 days");
  await form.getByLabel("Current employer").fill("Acme");
  await form.getByLabel("Current job title").fill("QA Engineer");
  await form.getByLabel("Current CTC").fill("₹6 LPA");
  await form.getByLabel("Expected CTC").fill("₹8 LPA");
  await form.getByLabel(/I agree/).check();
  const cv = form.getByLabel("Your CV");
  await cv.setInputFiles({ name: "cv.exe", mimeType: "application/x-msdownload", buffer: Buffer.from("MZ") });
  await form.getByRole("button", { name: "Send application" }).click();
  await expect(form.getByText("Your CV must be a PDF or Word file")).toBeVisible();
  await cv.setInputFiles(pdf("big.pdf", 5 * 1024 * 1024));
  await form.getByRole("button", { name: "Send application" }).click();
  await expect(form.getByText(/the limit is 4 MB/)).toBeVisible();
  await cv.setInputFiles(pdf());
  await form.getByRole("button", { name: "Send application" }).click();
  // No email is configured on the test server, and job applications need email: the server accepts the
  // application (every check passed) and then says it couldn't be sent.
  await expect(form.getByRole("alert")).toContainText("couldn't send your application just now");
  await expect(form.getByLabel("Full name")).toHaveValue("Asha Rao");

  // Renaming moves the page; the old address goes to Careers.
  await rolesTab();
  await page.getByRole("link", { name: "Edit E2E Test Engineer" }).click();
  await page.locator("#role-title").fill("E2E Test Lead");
  await page.getByRole("button", { name: "Save job opening" }).click();
  await expect(page.getByText("Job opening saved.")).toBeVisible();
  await expectOnPage(page, "/careers/roles/e2e-test-lead/", async () => (await page.locator("h1").textContent()) === "E2E Test Lead");
  await expectRedirectToCareers("/careers/roles/e2e-test-engineer/");

  // A team in use can't be deleted.
  await rolesTab();
  await page.getByRole("button", { name: "Delete team AI" }).click();
  await expect(page.getByText(/AI can't be deleted while these job openings use it/)).toBeVisible();

  // Hidden: off the Careers page, and its page redirects.
  await page.getByRole("button", { name: "Hide E2E Test Lead" }).click();
  await expect(page.getByText("Job opening hidden.")).toBeVisible();
  await expectRedirectToCareers("/careers/roles/e2e-test-lead/");
  await expectOnPage(page, "/careers/", async () => (await page.getByText("6 open roles").count()) === 1);

  await rolesTab();
  await page.getByRole("button", { name: "Delete E2E Test Lead" }).click();
  await expect(page.getByText("Job opening deleted.")).toBeVisible();
  await expect(page.getByText("E2E Test Lead")).toHaveCount(0);
  await expect(page).toHaveURL(/tab=jobs/);
});

test("roles: teams can be added, renamed and deleted", async () => {
  await rolesTab();
  await page.getByLabel("New team name").fill("E2E Team");
  await page.getByRole("button", { name: "Add team" }).click();
  await expect(page.getByText("Team added.")).toBeVisible();
  await page.getByLabel("Name of the E2E Team team").fill("E2E Squad");
  await page.getByRole("button", { name: "Rename E2E Team" }).click();
  await expect(page.getByText("Team renamed.")).toBeVisible();
  await page.getByRole("button", { name: "Delete team E2E Squad" }).click();
  await expect(page.getByText("Team deleted.")).toBeVisible();
  await expect(page.getByLabel("Name of the E2E Squad team")).toHaveCount(0);
});

test("roles: with none published, Careers offers the general application", async () => {
  await rolesTab();
  const hide = page.getByRole("button", { name: /^Hide / });
  // Each click reloads the list; wait for one button fewer before the next.
  for (let n = await hide.count(); n > 0; n--) {
    await hide.first().click();
    await expect(hide).toHaveCount(n - 1);
  }
  await expectOnPage(page, "/careers/", async () => (await page.getByRole("heading", { name: "No open roles right now" }).count()) === 1);
  await page.getByRole("link", { name: "Send a general application" }).click();
  await expect(page).toHaveURL(/\/careers\/apply\/$/);
  await expect(page.getByRole("form", { name: "General application" }).getByRole("checkbox", { name: "Navi Mumbai" })).toBeVisible();

  await rolesTab();
  const show = page.getByRole("button", { name: /^Publish / });
  for (let n = await show.count(); n > 0; n--) {
    await show.first().click();
    await expect(show).toHaveCount(n - 1);
  }
  await expectOnPage(page, "/careers/", async () => (await page.getByText("6 open roles").count()) === 1);
});
