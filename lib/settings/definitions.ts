import { z } from "zod";

/**
 * Every setting an admin can change on /admin/?tab=settings, with the text shown next to it. Saved values are read at
 * runtime, so a change takes effect at once, without a new deployment. A setting with no saved value falls back to the
 * Vercel environment variable of the same name (the variables in .env.example), then to its default.
 *
 * Client-safe: no secrets or Node APIs here. Storage is in ./store.ts.
 */
export type SettingKind = "text" | "email" | "url" | "secret" | "select";

export type SettingDef = {
  key: SettingKey;
  group: SettingGroup;
  label: string;
  description: string;
  kind: SettingKind;
  placeholder?: string;
  options?: { value: string; label: string }[];
  /** Used when neither a saved value nor a Vercel variable exists. */
  fallback?: string;
  validate: z.ZodType<string>;
};

export const SETTING_KEYS = [
  "RESEND_API_KEY", "LEAD_FROM", "LEAD_NOTIFY_TO", "COMMUNITY_NOTIFY_TO", "CAREERS_NOTIFY_TO", "JOBS_NOTIFY_TO",
  "SHEETS_WEBHOOK_URL", "SHEETS_WEBHOOK_SECRET",
  "NEXT_PUBLIC_TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY",
  "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN",
  "NEXT_PUBLIC_GA_ID", "NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION", "NEXT_PUBLIC_BING_SITE_VERIFICATION",
  "CRM_PROVIDER",
] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

export const SETTING_GROUPS = {
  email: { title: "Form emails (Resend)", intro: "Every form on the site (enquiries, 2Klicks demos, community sign-ups, Shambhavi 108, job applications) sends a notification to your team and a short acknowledgement to the person who filled it in. Emails go out through Resend (resend.com)." },
  sheet: { title: "Google Sheet log", intro: "Each submission is also added as a row to a Google Sheet, through the Apps Script in docs/google-sheet-webhook.gs. A submission counts as received if the email or the Sheet works; if neither is set up, forms show an error so no enquiry is silently lost." },
  spam: { title: "Spam protection (Cloudflare Turnstile)", intro: "Turnstile checks that forms are used by people, usually without a puzzle. (The admin sign-in uses only the keys set in Vercel.) Set both keys or neither: with only the secret key set, every form is rejected." },
  rate: { title: "Rate limiting (Upstash)", intro: "Optional. Limits each form, and the admin sign-in, to 5 attempts per 10 minutes from the same internet address. Leave both empty to switch it off; Turnstile still applies." },
  seo: { title: "SEO and analytics", intro: "Connects the site to Google Analytics, Google Search Console and Bing Webmaster Tools. None of these values is secret: they appear in the page source." },
  crm: { title: "CRM", intro: "Reserved for the CRM connection (website plan, step 7)." },
} as const;
export type SettingGroup = keyof typeof SETTING_GROUPS;

const optional = (schema: z.ZodType<string>) => z.union([z.literal(""), schema]);
const email = z.string().trim().email("Enter one email address, e.g. info@texiri.com");
const httpsUrl = (message: string) => z.string().trim().url(message).refine((u) => u.startsWith("https://"), message);

export const SETTINGS: SettingDef[] = [
  {
    key: "RESEND_API_KEY", group: "email", kind: "secret", label: "Resend API key",
    description: "The key that lets the site send email. Create it in Resend → API Keys with \"Sending access\". It starts with re_. Without it, no notification or acknowledgement emails are sent (submissions still reach the Google Sheet if that is set up).",
    placeholder: "re_…",
    validate: optional(z.string().trim().regex(/^re_[A-Za-z0-9_]{8,}$/, "A Resend key starts with re_")),
  },
  {
    key: "LEAD_FROM", group: "email", kind: "text", label: "Sender (From)",
    description: "Name and address the emails come from, as Name <address>. The domain (texiri.com) must be verified in Resend → Domains, or Resend refuses to send.",
    placeholder: "Texiri Solutions <website@texiri.com>", fallback: "Texiri Solutions <website@texiri.com>",
    validate: optional(z.string().trim().regex(/^([^<>]+<[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+>|[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+)$/, "Use the form Texiri Solutions <website@texiri.com>")),
  },
  {
    key: "LEAD_NOTIFY_TO", group: "email", kind: "email", label: "Enquiries go to",
    description: "Inbox that receives business enquiries and 2Klicks demo requests. Replies to the notification go straight to the person who wrote. Also used for community sign-ups and Shambhavi 108 applications when their own inboxes below are empty.",
    placeholder: "info@texiri.com", fallback: "info@texiri.com",
    validate: optional(email),
  },
  {
    key: "COMMUNITY_NOTIFY_TO", group: "email", kind: "email", label: "Community sign-ups go to",
    description: "Inbox for TEXIRI AI Community join requests. Leave empty to use the enquiries inbox.",
    placeholder: "community@texiri.com",
    validate: optional(email),
  },
  {
    key: "CAREERS_NOTIFY_TO", group: "email", kind: "email", label: "Shambhavi 108 applications go to",
    description: "Inbox for Shambhavi 108 registrations. Leave empty to use the enquiries inbox. (Job applications from the Careers page have their own inbox, below.)",
    placeholder: "careers@texiri.com",
    validate: optional(email),
  },
  {
    key: "JOBS_NOTIFY_TO", group: "email", kind: "email", label: "Job applications go to",
    description: "Inbox for applications sent from the role pages and the general application on the Careers page, with the applicant's CV attached. These need the Resend API key: without email, the application can't be delivered and the applicant is asked to try again.",
    placeholder: "careers@texiri.com", fallback: "careers@texiri.com",
    validate: optional(email),
  },
  {
    key: "SHEETS_WEBHOOK_URL", group: "sheet", kind: "url", label: "Apps Script web-app URL",
    description: "The address of the deployed Apps Script (Deploy → Manage deployments → Web app URL). It starts with https://script.google.com/macros/s/ and ends with /exec.",
    placeholder: "https://script.google.com/macros/s/…/exec",
    validate: optional(httpsUrl("Paste the full https://script.google.com/… address")),
  },
  {
    key: "SHEETS_WEBHOOK_SECRET", group: "sheet", kind: "secret", label: "Sheet shared secret",
    description: "The same secret that is set as SECRET in the Apps Script's Script properties. The script ignores rows that don't carry it. Use at least 16 random characters.",
    validate: optional(z.string().trim().min(16, "Use at least 16 characters")),
  },
  {
    key: "NEXT_PUBLIC_TURNSTILE_SITE_KEY", group: "spam", kind: "text", label: "Turnstile site key",
    description: "The public key from Cloudflare → Turnstile → your site → Settings. It is visible in the page source; that's expected. The texiri.com domain must be listed on the Turnstile site.",
    placeholder: "0x4AAAAAAA…",
    validate: optional(z.string().trim().regex(/^[\w-]{10,}$/, "Paste the site key exactly as Cloudflare shows it")),
  },
  {
    key: "TURNSTILE_SECRET_KEY", group: "spam", kind: "secret", label: "Turnstile secret key",
    description: "The secret key shown next to the site key in Cloudflare. The server uses it to confirm each check. Never share it. The admin sign-in doesn't use these two keys: it uses only the Vercel variables, so a wrong key here can't lock you out.",
    validate: optional(z.string().trim().regex(/^[\w-]{10,}$/, "Paste the secret key exactly as Cloudflare shows it")),
  },
  {
    key: "UPSTASH_REDIS_REST_URL", group: "rate", kind: "url", label: "Upstash REST URL",
    description: "From the Upstash console → your Redis database → REST API → UPSTASH_REDIS_REST_URL. It starts with https:// and ends with upstash.io.",
    placeholder: "https://…upstash.io",
    validate: optional(httpsUrl("Paste the full https://… address from Upstash")),
  },
  {
    key: "UPSTASH_REDIS_REST_TOKEN", group: "rate", kind: "secret", label: "Upstash REST token",
    description: "The UPSTASH_REDIS_REST_TOKEN shown next to the URL (not the read-only token).",
    validate: optional(z.string().trim().min(20, "Paste the full token from Upstash")),
  },
  {
    key: "NEXT_PUBLIC_GA_ID", group: "seo", kind: "text", label: "Google Analytics 4 measurement ID",
    description: "From Google Analytics → Admin → Data streams → your web stream. It starts with G-. Saving it shows visitors a consent banner; nothing loads from Google until they accept. Works on the live site only, never on previews. Have the Cookie Policy and Privacy Policy reviewed before switching this on.",
    placeholder: "G-XXXXXXXXXX",
    validate: optional(z.string().trim().regex(/^G-[A-Z0-9]{4,20}$/, "A measurement ID looks like G-XXXXXXXXXX, in capitals")),
  },
  {
    key: "NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION", group: "seo", kind: "text", label: "Google Search Console code",
    description: "Proves to Google that you own the site. In Search Console → Settings → Ownership verification → HTML tag, copy only the text inside content=\"…\", not the whole tag. Save it here, then press Verify in Search Console. Keep it saved afterwards, or the site loses its verification.",
    validate: optional(z.string().trim().regex(/^[\w-]{20,100}$/, "Paste only the text inside content=\"…\", not the whole tag")),
  },
  {
    key: "NEXT_PUBLIC_BING_SITE_VERIFICATION", group: "seo", kind: "text", label: "Bing Webmaster Tools code",
    description: "Proves to Bing that you own the site. In Bing Webmaster Tools choose the HTML meta tag option and copy only the text inside content=\"…\". Save it here, then press Verify in Bing. Keep it saved afterwards.",
    validate: optional(z.string().trim().regex(/^[A-Za-z0-9]{16,64}$/, "Paste only the text inside content=\"…\", not the whole tag")),
  },
  {
    key: "CRM_PROVIDER", group: "crm", kind: "select", label: "CRM provider",
    description: "Which CRM will receive enquiries once the integration is built. It has no effect yet: enquiries go to email and the Google Sheet only.",
    options: [{ value: "", label: "None" }, { value: "hubspot", label: "HubSpot" }, { value: "zoho", label: "Zoho CRM" }],
    validate: z.enum(["", "hubspot", "zoho"]),
  },
];

/**
 * Settings that stay in Vercel (Project → Settings → Environment Variables) and are shown read-only. Changing one
 * needs a redeploy, because the site needs it before it can read the saved settings, or it is fixed when the site is
 * built.
 */
export const DEPLOYMENT_SETTINGS: { key: string; label: string; description: string; secret?: boolean }[] = [
  { key: "NEXT_PUBLIC_SITE_ENV", label: "Site environment", description: "\"production\" only on the live site. Anything else keeps the deployment out of search engines. Fixed at build time, and set per environment so a preview can never be indexed by mistake." },
  { key: "NEXT_PUBLIC_SITE_URL", label: "Site address", description: "The public address (https://www.texiri.com), used in the sitemap, canonical links and link previews. Fixed at build time." },
  { key: "NEXT_PUBLIC_SHOW_UNFINISHED", label: "Show unfinished pages", description: "\"true\" or \"false\" to override the default (shown on previews, hidden on production). Fixed at build time, because it decides which pages are generated." },
  { key: "BLOB_READ_WRITE_TOKEN", label: "Photo and settings storage", description: "Access to the Vercel Blob store that holds the photos and these settings. Set automatically when the store is connected to the project.", secret: true },
  { key: "ADMIN_PASSWORD_HASH", label: "Admin password", description: "The hashed admin password. Generate a new one with node scripts/hash-admin-password.mjs.", secret: true },
  { key: "ADMIN_SESSION_SECRET", label: "Admin session secret", description: "Signs the admin sign-in cookie. Changing it, or the admin password, signs everyone out.", secret: true },
];

export const settingDef = (key: SettingKey) => SETTINGS.find((s) => s.key === key)!;

export type SavedSettings = Partial<Record<SettingKey, string>>;
export type ResolvedSettings = Record<SettingKey, string | undefined>;
export type SettingSource = "saved" | "vercel" | "default" | "unset";

/** Saved value → Vercel variable → default. Empty strings count as not set. */
export function resolveSettings(saved: SavedSettings, env: Record<string, string | undefined>): ResolvedSettings {
  const out = {} as ResolvedSettings;
  for (const def of SETTINGS) out[def.key] = sourceOf(def, saved, env).value;
  return out;
}

export function sourceOf(def: SettingDef, saved: SavedSettings, env: Record<string, string | undefined>): { source: SettingSource; value: string | undefined } {
  const s = saved[def.key]?.trim();
  if (s) return { source: "saved", value: s };
  const e = env[def.key]?.trim();
  if (e) return { source: "vercel", value: e };
  if (def.fallback) return { source: "default", value: def.fallback };
  return { source: "unset", value: undefined };
}

/** Problems that make a part of the site stop working, shown above the settings. */
export function settingsWarnings(r: ResolvedSettings): string[] {
  const w: string[] = [];
  if (!r.RESEND_API_KEY && !(r.SHEETS_WEBHOOK_URL && r.SHEETS_WEBHOOK_SECRET)) w.push("Neither email (Resend API key) nor the Google Sheet is set up: forms will show an error instead of sending.");
  if (Boolean(r.SHEETS_WEBHOOK_URL) !== Boolean(r.SHEETS_WEBHOOK_SECRET)) w.push("The Google Sheet needs both the web-app URL and the shared secret.");
  if (r.TURNSTILE_SECRET_KEY && !r.NEXT_PUBLIC_TURNSTILE_SITE_KEY) w.push("The Turnstile secret key is set without the site key: every form will be rejected.");
  if (r.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !r.TURNSTILE_SECRET_KEY) w.push("The Turnstile site key is set without the secret key: the check is shown but not verified.");
  if (Boolean(r.UPSTASH_REDIS_REST_URL) !== Boolean(r.UPSTASH_REDIS_REST_TOKEN)) w.push("Rate limiting needs both the Upstash URL and token; it is off until both are set.");
  return w;
}

export type FormChange = { next: SavedSettings; errors: Partial<Record<SettingKey, string>> };

/**
 * Applies the settings form to the saved values. Secret fields left empty keep their value; "clear" removes the
 * saved value so the Vercel variable (or default) applies again. A value equal to the Vercel variable isn't saved.
 */
export function applySettingsForm(current: SavedSettings, form: Record<string, string | undefined>, env: Record<string, string | undefined>): FormChange {
  const next: SavedSettings = { ...current };
  const errors: FormChange["errors"] = {};
  for (const def of SETTINGS) {
    if (form[`clear_${def.key}`] === "on") {
      delete next[def.key];
      continue;
    }
    const raw = form[def.key];
    if (raw === undefined) continue;
    const value = raw.trim();
    if (def.kind === "secret" && value === "") continue;
    if (value === "" || (!current[def.key] && value === (env[def.key]?.trim() ?? def.fallback ?? ""))) {
      delete next[def.key];
      continue;
    }
    const parsed = def.validate.safeParse(value);
    if (!parsed.success) errors[def.key] = parsed.error.issues[0]?.message ?? "Not valid";
    else next[def.key] = value;
  }
  return { next, errors };
}
