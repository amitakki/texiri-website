# Launch checklist

Work through this list before pointing www.texiri.com at the new site. Tick each item as it's done.

## 1. Content and legal
- [ ] Every row in [content-decisions.md](content-decisions.md) is `Done` or `Dropped`.
- [ ] `npm run placeholders -- --strict` passes (no `TO VERIFY`, `TO CONFIRM`, `[X]` or `<Placeholder>` left in the code).
- [ ] Production (`NEXT_PUBLIC_SITE_ENV=production`) hides every page that isn't ready (see `lib/pages.ts`: Insights articles until `ready: true` in `lib/insights.ts`, and `/about/csr/` until a real CSR event is published on `/admin/`) from menus, the footer, home-page cards and diagram links. Do not set `NEXT_PUBLIC_SHOW_UNFINISHED=true` on Production. The variable is read at build time, so redeploy after changing it. Mark each page `ready: true` as its real content goes in. Open the site and confirm no menu item leads to a "being written" page.
- [ ] The CI "Placeholder gate" passes on the `launch` branch (merge the release candidate there first).
- [ ] The placeholder photos are replaced with real ones on `/admin/`, and at least one real CSR event is published (see [photo-requests.md](photo-requests.md) §3). Check with `npm run placeholders -- --strict --manifest` and the production `BLOB_READ_WRITE_TOKEN` in the environment: it reads the published photos, which the CI gate can't.
- [x] A lawyer has reviewed the Privacy Policy, Cookie Policy and Terms, and the "Draft" badges are removed.
- [ ] The lawyer has reviewed the Cookie Policy and Privacy Policy again: both changed on 31 December 2026 to cover Google Analytics. Do this before saving a measurement ID.
- [x] The grievance officer and retention periods are filled in on the Privacy Policy.

## 1b. Specialist repositioning (founder brief, Dec 2026)
From the brief's own launch checklist. Decisions on each are in [content-decisions.md §12](content-decisions.md#12-specialist-repositioning-dec-2026).
- [ ] Every value the brief left in brackets is confirmed or removed: the missing `[X]` lines and quotes (R4). Article #5, the roles, the Academy ladder, the AI wording and the SEO titles were approved on 19 Dec 2026 (R14–R16, R22–R24).
- [x] Practice lead names, photos and bios: not required; About shows Muttu and Santosh, the RE-FX page shows Muttu (R17).
- [ ] Real team and office photos, with no placeholder images left (IMG2, IMG3, IMG11–13).
- [x] At least 3 case studies with outcome numbers: retail (10,000+ leases), utility (20,000+ WBS elements), telecom (days to hours) and Singapore (8,000+ contracts). Quotes carry a role where one is approved (R6); the telecom and Singapore quotes are still to come (R4).
- [ ] 2Klicks PS and FI/CO object lists confirmed by the 2Klicks product lead.
- [ ] Assessment and health-check offers priced and scoped (the site states durations only: RE-FX health check 5 working days; PS and finance migration assessments 3 working days).
- [x] Careers lists evergreen roles and the Texiri Academy (drafts, R15 and R16).
- [ ] HR reviews the open roles on `/admin/?tab=jobs` (R15, R28): correct, hide or delete each one, and add any new ones.
- [x] 301 redirects in place (`next.config.ts`; see section 7 for the list to test).
- [ ] SEO titles and descriptions: the SEO pass (Dec 2026) shortened titles to 60 characters and descriptions to 160 on every page, including the ones approved in R14–R16 and R24. The founder re-confirms the new wording (the old text is in git history), or restores the brief's text; `e2e/seo.spec.ts` enforces the lengths.
- [ ] Form submissions tested end to end with the new enquiry types and fields (section 6).
- [ ] LinkedIn company page updated to the same positioning on launch day.

## 2. Email (Resend)
- [ ] Create a Resend account and add the domain `texiri.com`.
- [ ] Add the SPF, DKIM and (recommended) DMARC DNS records Resend gives you, and wait for the domain to show **Verified**.
- [ ] Create an API key with "sending" access only.
- [ ] Decide which inboxes receive each form (see `LEAD_NOTIFY_TO`, `COMMUNITY_NOTIFY_TO`, `CAREERS_NOTIFY_TO`, `JOBS_NOTIFY_TO` below). Job applications are delivered only by email (the CV is attached), so they need Resend.

## 3. Google Sheet log
- [ ] Create a Google Sheet owned by a company Google account (not a personal one).
- [ ] Add the script from [google-sheet-webhook.gs](google-sheet-webhook.gs) and deploy it as a web app, following the steps at the top of that file.
- [ ] Share the sheet only with the people who handle leads, applications and community members.

## 4. Spam protection
- [ ] Create a Cloudflare Turnstile widget. Add the production hostname (`www.texiri.com`) and the Vercel preview hostname.
- [ ] Optional but recommended: create an Upstash Redis database for rate limiting (5 submissions per 10 minutes per visitor).

## 5. Vercel environment variables
Set these in **Project → Settings → Environment Variables**. "Prod only" means set it for the Production environment only.

**Admin settings.** Once the Blob store and the admin password are set up, everything from the Turnstile keys to the Upstash token (and the SEO and analytics values and `CRM_PROVIDER`) can instead be entered at **`/admin/` → Settings**, separately for Production and Preview, and changed later without a redeploy. A value saved there wins over the Vercel variable. Only these must stay in Vercel: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SITE_ENV`, `NEXT_PUBLIC_SHOW_UNFINISHED`, `BLOB_READ_WRITE_TOKEN`, `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET`. To put Turnstile on the `/admin/` sign-in, also set both Turnstile keys in Vercel: the sign-in ignores the keys saved on the admin page.

| Variable | Value | Scope |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://www.texiri.com` | All |
| `NEXT_PUBLIC_SITE_ENV` | `production` | **Prod only.** Leaving it unset on previews keeps them out of search engines. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key | All |
| `TURNSTILE_SECRET_KEY` | Turnstile secret key | All |
| `RESEND_API_KEY` | Resend API key | All |
| `LEAD_FROM` | `Texiri Solutions <website@texiri.com>` | All |
| `LEAD_NOTIFY_TO` | Inbox for business enquiries (default `info@texiri.com`) | All |
| `COMMUNITY_NOTIFY_TO` | Inbox for community sign-ups | All |
| `CAREERS_NOTIFY_TO` | Inbox for Shambhavi 108 applications | All |
| `JOBS_NOTIFY_TO` | Inbox for job applications from the role pages and `/careers/apply/`, with the CV attached (default careers@texiri.com) | All |
| `SHEETS_WEBHOOK_URL` | Apps Script web-app URL | All |
| `SHEETS_WEBHOOK_SECRET` | The same secret set in the Apps Script | All |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Upstash credentials (optional). Turns on rate limiting for the forms and the `/admin/` sign-in: 5 tries per 10 minutes per IP. The sign-in also has a basic limit that is always on (per server instance), but Upstash is what holds across instances. The `/admin/` sign-in uses only the Turnstile keys set here in Vercel, never the ones saved on the admin page | All |
| `BLOB_READ_WRITE_TOKEN` | Set automatically when a Blob store is connected: **Storage → Create → Blob**, then connect it to this project for Production and Preview. Photos uploaded on `/admin/` and the photo manifest live there | All |
| `ADMIN_PASSWORD_HASH` / `ADMIN_SESSION_SECRET` | From `node scripts/hash-admin-password.mjs "the password"` (at least 8 characters). Share the password only with the people who manage photos. To change it, generate new values and redeploy; this also signs everyone out | All |

## 6. Test on the preview deployment
- [ ] Redeploy the Apps Script from `docs/google-sheet-webhook.gs` (it now accepts the "job" form): Deploy → Manage deployments → Edit → New version. The web-app URL stays the same.
- [ ] Submit each form (enquiry on `/contact/`, demo on `/2klicks/`, community join, Shambhavi 108, a job application on a role page with a PDF CV, and a general application on `/careers/apply/`). For the job applications, check the CV arrives attached and opens. Submit the enquiry once with a current system and target go-live filled in, and check the Google Sheet gains those two columns. Open an offer link (for example "Book a RE-FX health check") and check the enquiry type and message are filled in. For each one, check that:
  - the notification email arrives in the right inbox;
  - the acknowledgement email reaches the person who submitted;
  - a row appears in the right tab of the Google Sheet.
- [ ] Open `/contact/` by clicking through from another page, and check that the Turnstile widget still appears.
- [ ] Check that `/robots.txt` on the preview says `Disallow: /`.
- [ ] Website admin: sign in at `/admin/` and upload the photos (docs/photo-requests.md §3). Upload one iPhone HEIC photo and check it is the right way up. Publish, and check the Careers, About, Contact and Shambhavi 108 pages show the new photos within a few seconds (reload once if needed). Remove a photo, publish, and check its file is gone from the Blob store.
- [ ] Website admin, Job openings tab: add a test role, check it appears first on `/careers/` and on its own page within a few seconds, paste its address into Google's Rich Results Test (JobPosting), then hide and delete it.
- [ ] Before launch, run `npm run placeholders -- --manifest` with `BLOB_READ_WRITE_TOKEN` set: it lists any placeholder photos still published.

## 7. Domain cutover
- [ ] Add `www.texiri.com` and `texiri.com` to the Vercel project. Set `texiri.com` to redirect to `www.texiri.com` (permanent).
- [ ] Lower the DNS TTL a day ahead, then switch the DNS records to Vercel.
- [ ] Check that HTTPS works on both hostnames.
- [ ] Test every old URL redirects to its new page:
  - Old WordPress site: `/services/`, `/services/single-service/`, `/services/managed-services/`, `/services/data-migration/`, `/mobility-solutions/`, `/2klicks-create/`, `/about/2klicks-update/`, `/2klicks/create/`, `/2klicks/update/`, `/texiri-ai-community/`, `/shambhavi-108/`, `/services/careers/`, `/about/team/`, `/about/contact/`, `/home/footer/`.
  - Specialist repositioning (Dec 2026): `/sap/` → `/`, `/sap/consulting/` → `/sap/re-fx/`, `/sap/data-migration/` → `/migration/`, `/sap/btp/` and `/sap/managed-services/` → `/sap/support/`, `/ai-services/` → `/ai/`, `/industries/` → `/case-studies/`, `/about/leadership/` → `/about/#leadership`, `/insights/first-ai-use-case/` → `/ai/`.
  - In a browser: `/sap/consulting/#eam` lands on `/sap/project-systems/` and `/sap/consulting/#finance` on `/sap/fico/`.
- [ ] Check that `/robots.txt` on production allows crawling and lists the sitemap.
- [ ] Share `https://www.texiri.com/` in WhatsApp or LinkedIn (or use the LinkedIn Post Inspector / opengraph.xyz) and check the preview shows the logo image. Link previews are cached, so use the inspector's re-scrape button if an old preview appears.

## 8. Search engines
- [ ] Verify `www.texiri.com` in Google Search Console and Bing Webmaster Tools.
- [ ] Submit `https://www.texiri.com/sitemap.xml`.
- [ ] Use the URL Inspection tool on the homepage and request indexing.
- [ ] Check the homepage with Google's Rich Results Test (Organization and Breadcrumb data).

## 9. Old WordPress site (security)
The old homepage currently contains **11 hidden casino spam links** (`mpwhi.com`, "1win casino"), placed off-screen so visitors can't see them. That means the WordPress site has been hacked. Search engines can penalise this, so deal with it now, even before launch.
- [ ] Remove the injected links (check the homepage content, theme files, widgets and the database).
- [ ] Update WordPress core, the theme and every plugin. Delete unused plugins and themes.
- [ ] Change every WordPress admin password, the hosting/FTP passwords and the database password.
- [ ] Run a malware scan (for example Wordfence or Sucuri), and check for unknown admin users.
- [ ] After cutover, take the old site offline, or keep it only at a private address. Don't leave it publicly reachable.
- [ ] In Google Search Console, check **Security issues** and **Manual actions** after the cleanup.

## 10. After launch
- [ ] Watch the inboxes and the Google Sheet for the first week to make sure nothing is missed.
- [ ] Check Search Console's coverage report after one to two weeks.
- [ ] Plan the remaining steps from the README: CRM and CMS.

## SEO and analytics
- [ ] `NEXT_PUBLIC_SITE_ENV=production` and `NEXT_PUBLIC_SITE_URL=https://www.texiri.com` are set on Production only. Open `/robots.txt`: it must allow `/` and list the sitemap.
- [ ] In Vercel → Domains, `www.texiri.com` is the primary domain and `texiri.com` redirects to it (`next.config.ts` also redirects the bare host on production).
- [ ] Search Console: add the property, paste the code on `/admin/` → Settings → SEO and analytics (no redeploy needed), verify, then submit `https://www.texiri.com/sitemap.xml`. Do the same in Bing Webmaster Tools.
- [ ] Google Analytics 4: after legal counsel has reviewed the Cookie Policy and Privacy Policy again (section 1), set data retention to 14 months or less in Google Analytics and save the measurement ID (G-XXXXXXXXXX) on the live site's `/admin/` → Settings → SEO and analytics (no redeploy needed). Check that nothing loads from Google until "Accept analytics" is chosen, and that "Cookie settings" appears in the footer.
- [ ] Run Google's Rich Results test on the home page, a practice page, a case study and an article.
- [ ] `/admin/` stays out of search: it sends `noindex` and is not in the sitemap. It is deliberately not in robots.txt, because a search engine has to open the page to see `noindex`. Check with `curl -I https://www.texiri.com/admin/login/`.
- [ ] The e2e check `e2e/seo.spec.ts` passes in CI (titles, descriptions, canonicals, one h1, JSON-LD, image alts, admin noindex).
