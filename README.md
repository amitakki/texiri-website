# Texiri Solutions — website (Next.js)

The new www.texiri.com, replacing the WordPress site. It covers the SAP modules (RE-FX, Project Systems, FICO, Support), SAP data migration, 2Klicks, AI for SAP, the TEXIRI AI Community, Insights, careers (with job openings) and Shambhavi 108.

**Status:** steps 1–6 of 10 are built, and the review fixes are in: the forms deliver submissions, the legal pages are reviewed by legal counsel (the Cookie Policy and Privacy Policy need a second review, since they now cover analytics), there are SEO and security headers, and tests and CI are set up. The hidden admin page (`/admin/`) manages photos, job openings and settings. The consent banner and Google Analytics are built and stay off until a measurement ID is saved. Still to come: CRM, CMS and launch. Before launch, work through [docs/launch-checklist.md](docs/launch-checklist.md). Open content questions are in [docs/content-decisions.md](docs/content-decisions.md).

## Stack
Next.js 15 (App Router, React Server Components, static pages) · TypeScript strict · Tailwind CSS v4 (tokens in `app/globals.css` `@theme`) · lucide-react · next/font (Archivo) · Zod · Cloudflare Turnstile · Resend (email) · Google Sheets (via Apps Script) · Vercel Blob (photos, job openings, admin settings) · Upstash (optional rate limit) · Vitest · Playwright + axe. Hosted on Vercel. Node 22 (the version CI uses).

## Setup
```bash
npm install
cp .env.example .env.local   # all optional locally; see below
npm run dev                  # http://localhost:3000
```
With no delivery keys set, local form submissions are accepted and only the form name is logged. Set the Turnstile test keys from `.env.example` to try the widget.

**To use the admin page locally:** run `node scripts/hash-admin-password.mjs "a password"`, paste the two lines it prints (`ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`) into `.env.local`, restart `npm run dev`, and sign in at http://localhost:3000/admin/. Without a Blob token, uploads, job openings and settings are stored in `.data/` (git-ignored).

**Before the first e2e run:** `npx playwright install chromium`.

## Scripts
| Command | What it does |
| --- | --- |
| `npm run dev` | Development server (Turbopack) |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (`eslint.config.mjs`: next core-web-vitals + TypeScript) |
| `npm run format` | Prettier with the Tailwind class-sorting plugin |
| `npm test` | Vitest unit tests (`tests/unit/`): schemas, form helpers, lead delivery, admin session and login limit, photos, job openings, settings |
| `npm run test:e2e` | Playwright against a production build (run `npm run build` first): every route loads, one `<h1>`, no serious axe violations, navigation, forms, headers, redirects, and the admin page (`e2e/admin.spec.ts`, with its own test password and `.data-e2e/` storage set in `playwright.config.ts`) |
| `node scripts/generate-placeholder-images.mjs` | Regenerates the article illustrations and the built-in placeholder photos |
| `node scripts/generate-brand-images.mjs` | Regenerates the link-preview image and icons (`app/*.png`) after a logo or colour change |
| `npm run placeholders` | Lists unconfirmed content (`TO VERIFY`, `TO CONFIRM`, `[X]`, `<Placeholder>`). Add `-- --strict` to fail if any remain, and `-- --manifest` to also count placeholder photos still published and check for a real CSR event (reads the Blob store with `BLOB_READ_WRITE_TOKEN`, otherwise `.data/`) |
| `node scripts/hash-admin-password.mjs "…"` | Generates `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` for the admin page |

CI (`.github/workflows/ci.yml`) runs typecheck, lint, unit tests, build and Playwright on every push to `master` and on pull requests, and prints the placeholder report. On a `launch` branch (or a pull request into it) it also runs `npm run placeholders -- --strict`, which fails while any placeholder is left.

## Structure
```
app/
  layout.tsx              header, footer, skip link, Organization JSON-LD, noindex outside production
  globals.css             design tokens — the single source of truth
  page.tsx                Home
  sap/re-fx|project-systems|fico|support/, migration/, 2klicks/, ai/, ai-community/, ai-community/join/
  case-studies/, case-studies/[slug]/   content from lib/case-studies.ts (unlisted cases are noindex)
  insights/, insights/<article>/   index from lib/insights.ts; one dedicated page per article
  about/ (leadership at #leadership), about/csr/, careers/, careers/shambhavi-108/, contact/
  careers/roles/[slug]/, careers/apply/   one page per published job opening, and the general application
  legal/privacy|cookies|terms/   legal pages (reviewed by legal counsel)
  admin/                  hidden admin page: login/, the Photos / Job openings / Settings tabs, actions.ts, api/upload/
  uploads/[name]/         serves photos uploaded locally (.data/uploads/) when there is no Blob store
  actions/                server actions: enquiry, community, shambhavi, jobs
  robots.ts, sitemap.ts
  opengraph-image.png, twitter-image.png, icon.png, apple-icon.png   static so trailingSlash never redirects them
components/
  ui.tsx                  Button, Kicker, Placeholder, PilotLabel, Section, H2, SiteImage
  sections.tsx            Breadcrumbs, Hero, CredibilityStrip, NumberedGrid, CheckList, TestimonialCard,
                          CaseStudyCard, FAQAccordion, CTABand, StickyMobileCTA
  HeroCarousel.tsx        home hero: a rotating full-width card per service, with stats from lib/hero-services.ts
  diagrams.tsx            ModulePanel: the three modules with the migration strip (semantic HTML, no raster)
  practice.tsx            module-page blocks: WhoFor, ProblemCards, ServiceTable, FeaturedOffer, Callout, CaseCards
  Tabs.tsx, CaseFilter.tsx, HashForward.tsx   2Klicks module tabs, case-study filter, old #anchor forwarding (client)
  article.tsx, visuals.tsx   Insights article blocks; timelines, 2Klicks flow, delivery map, result bars
  SiteHeader.tsx          mega-menu + mobile drawer (client)
  SiteFooter.tsx, FooterColumns.tsx, LeadershipSection.tsx, Shambhavi108.tsx, RoleList.tsx, LegalPage.tsx, Motion.tsx
  PhotoSet.tsx, PhotoCarousel.tsx, PhotoGrid.tsx   photos from the admin manifest
  EnquiryForm.tsx, ContactEnquiryForm.tsx, CommunityJoinForm.tsx, ShambhaviForm.tsx, JobApplicationForm.tsx
  Turnstile.tsx, Honeypot.tsx, SiteSettings.tsx (public settings such as the Turnstile site key, passed from the layout)
  admin/                  the admin page's client components: login, photos, job openings, settings, upload
middleware.ts             sends signed-out visitors from /admin/ to the login
lib/
  site.ts                 contact details, offices, nav, DEMO_HREF, Organization JSON-LD
  company.ts              credentials, testimonials, leaders, hiring steps, Shambhavi 108 steps
  roles/                  open roles managed on /admin/?tab=jobs: schema, built-in roles, edits (ops), description format, storage
  jobs.ts                 job application form: fields and CV checks
  case-studies.ts         case studies (founder brief, Dec 2026, and the Texiri Profile 2026)
  offers.ts               offer buttons (health check, assessments, workshop) and their prefilled contact links
  insights.ts             Insights article list (home cards and /insights/); `ready` publishes an article
  pages.ts                which pages are ready or hidden (isReady, isLive)
  images.ts               illustrations and diagrams with their alt text
  seo.ts                  title and description limits, and the metadata of the job pages
  json-ld.ts              safe JSON-LD serialisation for <script> tags
  photos/                 photo manifest managed on /admin/: schema and limits, defaults, draft edits (ops), storage (Vercel Blob or .data/)
  admin/                  admin session (signed cookie), password check, login limit
  settings/               admin settings: definitions and descriptions, encrypted storage, runtime getters
  enquiry.ts, community.ts, shambhavi.ts   Zod schemas shared by client and server
  leads.ts                delivery: Resend notification + acknowledgement, Google Sheet row
  forms.ts, turnstile.ts, rate-limit.ts    shared form helpers, Turnstile check, optional Upstash limit
  env.ts                  isProd (NEXT_PUBLIC_SITE_ENV)
docs/
  content-decisions.md    every open placeholder, its old-site value and owner
  launch-checklist.md     env vars, DNS, email, Sheet, redirects, Search Console, old-site clean-up
  photo-requests.md       how to use the admin page (§3), photo rules and pending photo items
  visual-asset-brief.md   what each image should show, sizes and consent
  google-sheet-webhook.gs Apps Script that receives form rows
scripts/                  placeholder check, admin password hash, brand images, illustrations (illustration-kit.mjs + one file per area)
tests/unit/, e2e/         Vitest and Playwright tests
```

## Link previews
Shared links show `app/opengraph-image.png`: the logo, centred so it survives the square crop some apps apply. Until www.texiri.com points at this site, `METADATA_BASE` in `lib/site.ts` uses the Vercel deployment's own address for image URLs. www.texiri.com is still the old WordPress site, which doesn't have the image. Preview deployments behind Vercel Authentication can't be scraped, so test previews on the public production URL.

## Photos and the admin page
Photos (the six Life at Texiri slots, the office building and Shambhavi 108, each a carousel of up to 4 photos; the leadership portraits; CSR events) are managed on the hidden page **`/admin/`**: upload, caption, reorder, then publish. They are stored with a manifest in Vercel Blob, and the public pages stay static and refresh within seconds of a publish (`revalidateTag("photos")`). Limits (photos per section and per CSR event) are in `lib/photos/limits.ts`. How to use it: `docs/photo-requests.md` §3. Setup: `BLOB_READ_WRITE_TOKEN`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET` (`docs/launch-checklist.md` §5). Without a Blob token the site shows the built-in photos from `lib/photos/defaults.ts`; `npm run dev` stores uploads in `.data/`.

**Job openings tab** (`/admin/?tab=jobs`): post, edit, hide and delete the open roles on `/careers/`, and edit the teams. Each change is saved at once as a new version of one JSON document (Vercel Blob or `.data/roles.json`, shared by every environment, like the photos) and the Careers pages refresh within seconds (`revalidateTag("roles")`). Until the first save, the built-in roles in `lib/roles/defaults.ts` are shown. Each published role has a page at `/careers/roles/<slug>/` with JobPosting data and an application form (`app/actions/jobs.ts`); the CV is emailed as an attachment to `JOBS_NOTIFY_TO` and never stored.

**Settings tab** (`/admin/?tab=settings`): the form email, Google Sheet, Turnstile, Upstash, SEO and analytics, and CRM settings, each with its description. They are stored encrypted per environment next to the photos (`lib/settings/`), read at runtime (`getSettings()`), and take effect on save without a deployment. A saved value wins; otherwise the Vercel variable of the same name applies. Deployment-level variables (site URL and environment, unfinished pages, storage and admin login) stay in Vercel and are shown read-only. The saved settings are encrypted with a key derived from `BLOB_READ_WRITE_TOKEN`: if that token is rotated, re-enter them.

**Admin sign-in.** One shared password, stored as `ADMIN_PASSWORD_HASH`. The session cookie lasts 8 hours (`middleware.ts` sends signed-out visitors to the login; every admin action checks again).
- Turnstile on the sign-in uses only the keys set in Vercel, never the ones saved on the Settings tab, so a wrong saved key can't lock anyone out.
- Failed sign-ins are limited to 5 per IP and 30 in all per 10 minutes in each server instance's memory (`lib/admin/login-limit.ts`), plus the Upstash limit when it's configured.
- **To change the password**, or if it's lost: run `node scripts/hash-admin-password.mjs "new password"`, replace both variables in Vercel and redeploy. This signs everyone out.
- Previews and production share the same photos and job openings: a change made on a preview's `/admin/` shows on the live site.

To run the e2e tests while `npm run dev` is running, build to another folder so the dev server doesn't overwrite the build: `NEXT_DIST_DIR=.next-e2e npm run build && NEXT_DIST_DIR=.next-e2e npm run test:e2e`.

## Images
Illustrations, diagrams and their alt text live in `lib/images.ts`, and pages render them with `<SiteImage>` from `components/ui.tsx`. None of them is a placeholder any more. `node scripts/generate-placeholder-images.mjs` draws the article illustrations into `public/images/illustrations/`, and the built-in placeholder photos (shown with a "PLACEHOLDER IMAGE" badge until a real photo is published on `/admin/`) into `public/images/placeholders/`; real supplied images live in their own folders (`team/`, `sap/`). Photos are not in `lib/images.ts`: see above. The open items are tracked in `docs/content-decisions.md` §9.

## Motion
- **Hero entrance:** `hero-enter` makes a hero's children rise in one after another on page load, and `hero-enter-late` delays the second column. This is pure CSS, so nothing waits for JavaScript.
- **Scroll reveal:** `components/Motion.tsx` (mounted in the layout) fades up each block of a section as it scrolls into view. Grids and lists reveal item by item. It only hides content that starts below the fold, and only after JavaScript runs. Add `data-no-reveal` to opt an element out.
- **Hover:** cards lift (`lift`), images inside links zoom slightly (`img-zoom`), arrow icons nudge forward, the header gains a shadow once the page scrolls, and menus drop in.
- **Reduced motion:** visitors who ask their system for reduced motion get none of this; the base layer turns off all transitions and animations.

## How form submissions work
Each form validates on the client and again in its server action, with one shared Zod schema. The server action then:
1. silently drops bots that fill the hidden honeypot field;
2. applies the rate limit (if Upstash is configured);
3. verifies Turnstile (if `TURNSTILE_SECRET_KEY` is set);
4. calls `deliverLead()`, which emails the right inbox, appends a row to the Google Sheet, and emails the person an acknowledgement.

Job applications (`app/actions/jobs.ts`) follow the same steps, and the CV is attached to the email to `JOBS_NOTIFY_TO`. It is never stored, so they need `RESEND_API_KEY`.

A submission counts as delivered if the email or the Sheet succeeds. If neither channel is configured, any environment other than local development rejects the submission, so a misconfigured deployment can't silently lose leads. Community members and Shambhavi applicants are never sent to the sales inbox or CRM.

## Environment variables
See [.env.example](.env.example) and the table in [docs/launch-checklist.md](docs/launch-checklist.md#5-vercel-environment-variables). The variables from `NEXT_PUBLIC_TURNSTILE_SITE_KEY` down to `CRM_PROVIDER` in the table below can also be set on `/admin/` → Settings, per environment and without a redeploy; a saved value wins over the Vercel variable. The rest must be set in Vercel.

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin, e.g. https://www.texiri.com |
| `NEXT_PUBLIC_SITE_ENV` | `production` on the production deployment only. Anything else adds noindex and `Disallow: /` |
| `NEXT_PUBLIC_SHOW_UNFINISHED` | `true` or `false` to override whether unfinished pages show (default: shown on previews, hidden on production). Read at build time |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob store for photos, job openings and admin settings. Set automatically when a Blob store is connected |
| `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET` | Admin sign-in, from `node scripts/hash-admin-password.mjs` |
| `PHOTOS_DATA_DIR` | Local storage folder when there is no Blob token (default `.data/`) |
| `NEXT_DIST_DIR` | Build folder (default `.next`); use `.next-e2e` to run e2e tests while `npm run dev` is running |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile. The admin sign-in uses only the Vercel values |
| `RESEND_API_KEY`, `LEAD_FROM` | Email delivery |
| `LEAD_NOTIFY_TO`, `COMMUNITY_NOTIFY_TO`, `CAREERS_NOTIFY_TO` | Inbox per form (default info@texiri.com) |
| `JOBS_NOTIFY_TO` | Inbox for job applications, CV attached (default careers@texiri.com); needs `RESEND_API_KEY` |
| `SHEETS_WEBHOOK_URL`, `SHEETS_WEBHOOK_SECRET` | Google Sheet log |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Optional rate limiting |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 measurement ID. Production only, and loads only after the visitor accepts |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Search Console and Bing ownership codes. [How to get these and the GA4 ID](#search-console-bing-and-google-analytics) |
| `CRM_PROVIDER` | `hubspot` or `zoho` (step 7) |

## Search Console, Bing and Google Analytics
All three are free. Use a company Google account, not a personal one, so access isn't lost when someone leaves. The old WordPress site may already have Analytics or Search Console set up: ask whoever managed it, and reuse them to keep the history. Menu names may differ slightly from these.

The values go on the live site's `/admin/` → **Settings → SEO and analytics**, and take effect on save. If the Blob store was connected after the last build, redeploy once first.

**Google Search Console**, once www.texiri.com points at this site:
1. In [Search Console](https://search.google.com/search-console), choose **Add property → URL prefix** and enter `https://www.texiri.com`.
2. Under **HTML tag**, copy only the text inside `content="…"`.
3. Save it on `/admin/` as the Google code, then press **Verify** in Search Console.
4. Under **Sitemaps**, submit `https://www.texiri.com/sitemap.xml`.

To verify before launch, while the old site is still live, choose **Domain** instead of **URL prefix**, enter `texiri.com`, and add the TXT record Google gives you to the domain's DNS. This covers `texiri.com` and `www`, and needs no code on `/admin/`. Submit the sitemap after launch.

**Bing:** in [Bing Webmaster Tools](https://www.bing.com/webmasters), choose **Import from Google Search Console** once Google is verified; no code is needed. To do it by hand, add `https://www.texiri.com`, choose **HTML Meta Tag**, save the text inside `content="…"` on `/admin/` as the Bing code, then verify.

**Google Analytics 4:**
1. In [Google Analytics](https://analytics.google.com), create an account and a property for `texiri.com`, with the India time zone.
2. Add a **Web** data stream for `www.texiri.com`. Skip the step that installs a tag: the site already does this.
3. Under **Admin → Data retention**, choose 14 months or less: the Privacy Policy promises no longer than that.
4. Copy the **Measurement ID** (`G-…`). To find it later: **Admin → Data streams →** the stream.
5. Save it on `/admin/` **only after legal counsel has reviewed the updated Cookie Policy and Privacy Policy**. Saving it turns on the consent banner straight away. Nothing loads from Google until a visitor accepts, and nothing loads outside production.

## Design and content rules carried into code
- Beige pages (`ground`), slightly darker `surface` sections, light ivory cards, white form fields, navy for emphasis. Default radii are cleared, so use the tokens: `rounded-card` (cards, panels, images), `rounded-control` (buttons, fields, small boxes), `rounded-chip` (tags) and `rounded-pill` (filters). `rounded-com`, `rounded-com-sm` and `rounded-tile` are for the community pages.
- Cards use the `card` utility, `card-navy` on navy, or `card-white` around a form. Add `lift` only when the whole card is a link.
- Dark heroes, offers and the closing banner use `hero-glow`, plus `sap-glow` for the orange version. Without it the glow is AI blue.
- Service pages use the dark hero: `<Hero tone="navy">` with `breadcrumbs`, and `ServicePanel` for the panel. Module pages, case studies and articles end with `RelatedLinks`.
- About, Contact, Careers, Insights and Case studies also use the dark hero. Articles and legal pages stay light and get their "On this page" list from `Contents`; in an article, wrap the `Part` sections in `ArticleParts` and the list is built from their titles.
- Long lists of services or features use `FoldCards` (`components/Fold.tsx`): cards on wide screens, rows that open and close on phones. Comparison tables use `FoldRows`.
- Animations live in `app/globals.css` and `components/Motion.tsx` and apply by themselves. Add `data-count` to an element that holds only a number to make it count up. Everything stops under reduced motion.
- Stock photos must be CC0, show no readable brand and never imply they show a client. Record the source in `docs/visual-asset-brief.md`.
- Mock SAP panels (`components/HeroPanel.tsx`) show invented records only and are always labelled "Illustrative".
- Section borders are 1px hairlines. Labels are flush left, including on buttons.
- Orange (`accent`) is a fill only. Small accent text uses `accent-700`, and button labels on orange are navy.
- Focus rings keep 3:1 contrast: put `surface-dark` on navy sections and `surface-bright` on orange or blue fills. `<Section tone="navy">`, the footer and `CTABand` already do. Components that can sit on navy take a prop (`Breadcrumbs tone="navy"`, `NumberedGrid onNavy`).
- Every unverified claim uses `<Placeholder>`. Track each one in `docs/content-decisions.md` and run `npm run placeholders` before launch.
- Pilots always carry `<PilotLabel>`; never present them as delivered work.
- One `<h1>` per page (checked by the e2e suite).
- Mobile first: every page must fit 320px without sideways scrolling (checked by the e2e suite).

## Known follow-ups
- `npm audit` reports PostCSS advisories in the copy bundled inside Next 15. It only processes our own CSS at build time, and the fix requires Next 16.
- Vitest 2 has dev-only advisories. Upgrading to Vitest 4 currently hits a peer-dependency conflict.
