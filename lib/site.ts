export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.texiri.com";

// Until www.texiri.com points at this site, share images and canonical links must use the deployment's own
// address: www.texiri.com is still the old WordPress site, so link previews there find no image.
const vercelHost = process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_URL;
/** Origin for metadata URLs (og:image, canonical). SITE_URL once NEXT_PUBLIC_SITE_ENV=production. */
export const METADATA_BASE = process.env.NEXT_PUBLIC_SITE_ENV === "production" || !vercelHost ? SITE_URL : `https://${vercelHost}`;

/** Demo requests live in the form on the 2Klicks page. Link here directly, not via the /2klicks/demo/ redirect. */
export const DEMO_HREF = "/2klicks/#demo";

/** "Talk to an SAP expert" buttons. The topic gives the contact page its matching headline (lib/offers.ts). */
export const EXPERT_HREF = "/contact/?topic=expert";

export const contact = {
  phone: "+91 7975305499",
  phoneDisplay: "+91 79753 05499",
  email: "info@texiri.com",
  hours: "Mon–Fri, 9am–7pm IST",
  // Confirmed by the founder (docs/content-decisions.md C1, C3–C5).
  legalName: "Texiri Solutions Private Limited",
  /** Company Identification Number (content decision C1). Hidden on the site while null. */
  cin: "U62099KA2026PTC222039" as string | null,
  linkedin: "https://www.linkedin.com/company/texiri-solutions/",
  instagram: "https://www.instagram.com/texirisolutions/",
};

/** `mapUrl` is the office's Google Maps share link ("Get directions"). It opens the Maps app on phones. */
export type Office = { name: string; label: string; street: string[]; locality: string; region: string; postalCode: string; mapUrl: string; hq?: boolean };

export const offices: Office[] = [
  { name: "Vijayapura (HQ)", label: "Headquarters", street: ["1st Floor, Torali Building, Anand Nagar", "Ashram Road, Opp. BLDE Engineering College"], locality: "Vijayapura", region: "Karnataka", postalCode: "586103", mapUrl: "https://maps.app.goo.gl/WXfn24zBGUPnfs969", hq: true },
  { name: "Navi Mumbai", label: "Office", street: ["CG Parivar House, EL-86, T.T.C Industrial Area", "MIDC Mahape"], locality: "Navi Mumbai", region: "Maharashtra", postalCode: "400701", mapUrl: "https://maps.app.goo.gl/DHUqUtoN45C6rndA8" },
];

export type Vertical = "sap" | "ai" | "community";
export type NavLink = { label: string; href: string; description?: string };
/**
 * `match` lists the path prefixes that mark the item as current, when they differ from `href`. A dropdown (`menu`) has
 * no overview page of its own, so its `href` is only used for matching; `feature` is an optional highlighted card.
 */
export type NavItem = NavLink & { vertical?: Vertical; match?: string[]; menu?: { links: NavLink[]; feature?: NavLink & { kicker: string } } };

// Specialist repositioning (founder brief, Dec 2026): three module pages, support, migration and AI for SAP.
export const primaryNav: NavItem[] = [
  {
    label: "SAP Expertise", href: "/sap/", vertical: "sap",
    menu: {
      links: [
        { label: "RE-FX & Lease Accounting", href: "/sap/re-fx/", description: "RE-FX, RE Classic to RE-FX, C4RE, IFRS 16 and ASC 842." },
        { label: "Project Systems", href: "/sap/project-systems/", description: "Capital projects: WBS, budgets, costs and settlement to assets." },
        { label: "Finance (FICO)", href: "/sap/fico/", description: "GL, controlling and asset accounting, from lease to ledger." },
        { label: "Support & extensions", href: "/sap/support/", description: "Support, consultants and development for RE-FX, PS and FICO." },
      ],
    },
  },
  {
    label: "SAP Data Migration", href: "/migration/", vertical: "sap", match: ["/migration/", "/2klicks/"],
    menu: {
      links: [
        { label: "SAP data migration", href: "/migration/", description: "Every module, with Syniti ADM / ADMM and SAP BODS." },
        { label: "2Klicks", href: "/2klicks/", description: "RE-FX, PS and FI/CO mass data from one Excel template." },
      ],
    },
  },
  { label: "AI for SAP", href: "/ai/", vertical: "ai" },
  { label: "Case studies", href: "/case-studies/" },
  { label: "Insights", href: "/insights/" },
  {
    label: "Company", href: "/about/", match: ["/about/", "/careers/", "/ai-community/"],
    menu: {
      links: [
        { label: "About", href: "/about/", description: "An SAP specialist that builds its own tools." },
        { label: "Careers", href: "/careers/", description: "Become a RE-FX, PS, FICO or data migration specialist." },
        { label: "AI Community", href: "/ai-community/", description: "Sessions, workshops and projects for anyone curious about AI." },
      ],
    },
  },
];

export const verticalCta: Record<Vertical, { label: string; short: string; href: string; className: string }> = {
  sap: { label: "Talk to an SAP expert", short: "Talk to us", href: EXPERT_HREF, className: "rounded-control bg-accent hover:bg-accent-600" },
  ai: { label: "Talk to an AI expert", short: "Talk to us", href: "/contact/?type=ai", className: "rounded-control bg-ai hover:bg-ai-600" },
  community: { label: "Join the community", short: "Join", href: "/ai-community/join/", className: "rounded-pill bg-com hover:bg-com-600" },
};

export function verticalFor(pathname: string): Vertical {
  if (pathname.startsWith("/ai-community")) return "community";
  if (pathname.startsWith("/ai/")) return "ai";
  return "sap";
}

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Texiri Solutions",
  legalName: contact.legalName,
  ...(contact.cin ? { identifier: contact.cin } : {}),
  url: SITE_URL,
  logo: `${SITE_URL}/texiri-logo.png`,
  email: contact.email,
  telephone: contact.phone,
  foundingDate: "2021",
  founder: { "@type": "Person", name: "Muttu Sarashetti", jobTitle: "Founder & CEO" },
  address: offices.map((o) => ({
    "@type": "PostalAddress",
    streetAddress: o.street.join(", "),
    addressLocality: o.locality,
    addressRegion: o.region,
    postalCode: o.postalCode,
    addressCountry: "IN",
  })),
  sameAs: [contact.linkedin, contact.instagram],
};

/**
 * The link-preview image (app/opengraph-image.png). Pages inherit it, but a page that sets its own `openGraph`
 * replaces the inherited one, image included, and must list it again.
 */
export const SHARE_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630, alt: "Texiri Solutions — SAP RE-FX, Project Systems and FICO specialists, SAP data migration and 2Klicks" };

/** Stable identifiers so other structured data (WebSite, Service, WebPage) can point at the one Organization. */
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const webSiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE_URL,
  name: "Texiri Solutions",
  inLanguage: "en-GB",
  publisher: { "@id": ORG_ID },
};
