# Texiri Solutions — website (Next.js)

The new www.texiri.com, replacing the WordPress site. It covers SAP Services, 2Klicks, AI Services, the TEXIRI AI Community, careers and Shambhavi 108.

**Status:** steps 1–6 of 10 are built, and the review fixes are in: the forms deliver submissions, the legal pages are reviewed by legal counsel, there are SEO and security headers, and tests and CI are set up. Next come steps 7–10: CRM, CMS, consent banner and analytics, and launch. Before launch, work through [docs/launch-checklist.md](docs/launch-checklist.md). Open content questions are in [docs/content-decisions.md](docs/content-decisions.md).

## Stack
Next.js 15 (App Router, React Server Components, static pages) · TypeScript strict · Tailwind CSS v4 (tokens in `app/globals.css` `@theme`) · lucide-react · next/font (Archivo) · Zod · Cloudflare Turnstile · Resend (email) · Google Sheets (via Apps Script) · Vitest · Playwright + axe.

## Setup
```bash
npm install
cp .env.example .env.local   # all optional locally; see below
npm run dev                  # http://localhost:3000
```
With no delivery keys set, local form submissions are accepted and only the form name is logged. Set the Turnstile test keys from `.env.example` to try the widget.

## Scripts
| Command | What it does |
| --- | --- |
| `npm run dev` | Development server (Turbopack) |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (`eslint.config.mjs`: next core-web-vitals + TypeScript) |
| `npm run format` | Prettier with the Tailwind class-sorting plugin |
| `npm test` | Vitest unit tests (`tests/unit/`): schemas, form helpers, lead delivery |
| `npm run test:e2e` | Playwright against a production build (run `npm run build` first): every route loads, one `<h1>`, no serious axe violations, navigation, forms, headers, redirects |
| `node scripts/generate-placeholder-images.mjs` | Regenerates the placeholder illustrations |
| `node scripts/generate-brand-images.mjs` | Regenerates the link-preview image and icons (`app/*.png`) after a logo or colour change |
| `npm run placeholders` | Lists unconfirmed content (`TO VERIFY`, `TO CONFIRM`, `[X]`, `<Placeholder>`). Add `-- --strict` to fail if any remain |

CI (`.github/workflows/ci.yml`) runs typecheck, lint, unit tests, build and Playwright on every push to `master` and on pull requests.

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
  legal/privacy|cookies|terms/   legal pages (reviewed by legal counsel)
  [...slug]/page.tsx      interim pages for routes in lib/pages.ts (always noindex)
  actions/                server actions: enquiry, community, shambhavi
  robots.ts, sitemap.ts
  opengraph-image.png, twitter-image.png, icon.png, apple-icon.png   static so trailingSlash never redirects them
components/
  ui.tsx                  Button, Kicker, Placeholder, PilotLabel, Section, H2, ImagePlaceholder
  sections.tsx            Breadcrumbs, Hero, CredibilityStrip, NumberedGrid, CheckList, TestimonialCard,
                          CaseStudyCard, FAQAccordion, CTABand, StickyMobileCTA
  diagrams.tsx            ModulePanel: the three modules with the migration strip (semantic HTML, no raster)
  practice.tsx            module-page blocks: WhoFor, ProblemCards, ServiceTable, FeaturedOffer, Callout, CaseCards, PracticeLead
  Tabs.tsx, CaseFilter.tsx, HashForward.tsx   2Klicks module tabs, case-study filter, old #anchor forwarding (client)
  SiteHeader.tsx          mega-menu + mobile drawer (client)
  SiteFooter.tsx, LeadershipSection.tsx, Shambhavi108.tsx, RoleList.tsx, LegalPage.tsx, Motion.tsx
  EnquiryForm.tsx, ContactEnquiryForm.tsx, CommunityJoinForm.tsx, ShambhaviForm.tsx
  Turnstile.tsx, Honeypot.tsx
lib/
  site.ts                 contact details, offices, nav, DEMO_HREF, Organization JSON-LD
  company.ts              credentials, testimonials, leaders, roles, hiring steps, Shambhavi 108 steps
  case-studies.ts         case studies (founder brief, Dec 2026, and the Texiri Profile 2026)
  offers.ts               offer buttons (health check, assessments, workshop) and their prefilled contact links
  insights.ts             Insights article list (home cards and /insights/)
  pages.ts                interim page content; which pages are ready or hidden (isReady, isLive)
  gallery.ts              Life at Texiri photos (Careers) and CSR events with their photos (/about/csr/)
  enquiry.ts, community.ts, shambhavi.ts   Zod schemas shared by client and server
  leads.ts                delivery: Resend notification + acknowledgement, Google Sheet row
  forms.ts, turnstile.ts, rate-limit.ts    shared form helpers, Turnstile check, optional Upstash limit
  env.ts                  isProd (NEXT_PUBLIC_SITE_ENV)
docs/
  content-decisions.md    every open placeholder, its old-site value and owner
  launch-checklist.md     env vars, DNS, email, Sheet, redirects, Search Console, old-site clean-up
  google-sheet-webhook.gs Apps Script that receives form rows
tests/unit/, e2e/         Vitest and Playwright tests
```

## Link previews
Shared links show `app/opengraph-image.png`: the logo, centred so it survives the square crop some apps apply. Until www.texiri.com points at this site, `METADATA_BASE` in `lib/site.ts` uses the Vercel deployment's own address for image URLs. www.texiri.com is still the old WordPress site, which doesn't have the image. Preview deployments behind Vercel Authentication can't be scraped, so test previews on the public production URL.

## Images
All images and their alt text live in `lib/images.ts`, and pages render them with `<SiteImage>` from `components/ui.tsx`. The founder portrait is the real photo from the old site. Everything else is an on-brand placeholder illustration, generated by `node scripts/generate-placeholder-images.mjs` into `public/images/placeholders/` and shown with a "PLACEHOLDER IMAGE" badge. Generated illustrations accepted as final (the article covers and the AI Services pilots image) are written to `public/images/illustrations/` instead and carry no badge; real supplied images live in their own folders (`team/`, `sap/`). To replace one, add the real file under `public/images/`, update `src` and remove `placeholder: true`. Gallery photos (Life at Texiri, CSR events) are listed the same way in `lib/gallery.ts`. The open items are tracked in `docs/content-decisions.md` §9.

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

A submission counts as delivered if the email or the Sheet succeeds. If neither channel is configured, any environment other than local development rejects the submission, so a misconfigured deployment can't silently lose leads. Community members and Shambhavi applicants are never sent to the sales inbox or CRM.

## Environment variables
See [.env.example](.env.example) and the table in [docs/launch-checklist.md](docs/launch-checklist.md#5-vercel-environment-variables).

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin, e.g. https://www.texiri.com |
| `NEXT_PUBLIC_SITE_ENV` | `production` on the production deployment only. Anything else adds noindex and `Disallow: /` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile |
| `RESEND_API_KEY`, `LEAD_FROM` | Email delivery |
| `LEAD_NOTIFY_TO`, `COMMUNITY_NOTIFY_TO`, `CAREERS_NOTIFY_TO` | Inbox per form (default info@texiri.com) |
| `SHEETS_WEBHOOK_URL`, `SHEETS_WEBHOOK_SECRET` | Google Sheet log |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Optional rate limiting |
| `CRM_PROVIDER` | `hubspot` or `zoho` (step 7) |

## Design and content rules carried into code
- Radius 0 everywhere (`--radius-*: initial`). Only the community pages use the `rounded-com`, `rounded-com-sm`, `rounded-tile`, `rounded-chip` and `rounded-pill` tokens.
- 2px section rules; labels flush left, including buttons.
- Orange (`accent`) is a fill only. Small accent text uses `accent-700`, and button labels on orange are navy.
- Focus rings keep 3:1 contrast: put `surface-dark` on navy sections and `surface-bright` on orange or blue fills. `<Section tone="navy">`, the footer and `CTABand` already do. Components that can sit on navy take a prop (`Breadcrumbs tone="navy"`, `NumberedGrid onNavy`).
- Every unverified claim uses `<Placeholder>`. Track each one in `docs/content-decisions.md` and run `npm run placeholders` before launch.
- Pilots always carry `<PilotLabel>`; never present them as delivered work.
- One `<h1>` per page (checked by the e2e suite).
- Mobile first: every page must fit 320px without sideways scrolling (checked by the e2e suite).

## Known follow-ups
- `npm audit` reports PostCSS advisories in the copy bundled inside Next 15. It only processes our own CSS at build time, and the fix requires Next 16.
- Vitest 2 has dev-only advisories. Upgrading to Vitest 4 currently hits a peer-dependency conflict.
