/** One stat on a hero card. `placeholder` marks a made-up sample number: it shows a SAMPLE badge until the real one is supplied. */
export type HeroStat = { value: string; label: string; placeholder?: boolean };
type Tone = "ok" | "due" | "warn";
/** What the SAP-style panel on a hero card shows. Records are invented, and the panel is labelled "Illustrative". */
export type HeroPanelData = { caption: string; title: string; /** The highlighted line at the bottom. */ result: string } & (
  | { kind: "contract"; rows: { field: string; value: string; status: string; tone: Tone }[] }
  | { kind: "wbs"; rows: { code: string; name: string; budget: number; actual: number; child?: boolean }[] }
  | { kind: "ledger"; columns: [string, string, string]; rows: { account: string; source: string; debit?: string; credit?: string }[]; total: string }
  | { kind: "load"; columns: [string, string, string]; rows: { object: string; source: string; loaded: string; status: string; tone: Tone }[] }
);
export type HeroService = { id: string; /** Dimmed background; decorative, so it has no alt text. */ photo: string; /** Which part of the photo to keep when it is cropped, as on phones (CSS object-position). */ photoFocus?: string; title: string; text: string; panel: HeroPanelData; pointers: string[]; /** What we do, in three lines, from the service pages. */ details: string[]; stats: HeroStat[]; href: string; link: string };

/**
 * The home hero carousel: one card per service (content decision R31). To confirm a sample stat, correct its value and
 * delete its `placeholder` flag. The stock photos sit dimmed behind the panels (R43).
 * The stats without the flag are already published elsewhere on the site.
 */
export const heroServices: HeroService[] = [
  {
    id: "re-fx", photo: "/images/hero/re-fx.webp", title: "RE-FX & Lease Accounting", href: "/sap/re-fx/", link: "Explore RE-FX",
    text: "We implement, migrate and support real estate portfolios and lease accounting on ECC, S/4HANA or C4RE.",
    panel: {
      kind: "contract", caption: "RE-FX contract", title: "Office lease 4711", result: "Valuation posted to Finance",
      rows: [
        { field: "Term", value: "1 Apr 2024 to 31 Mar 2031", status: "Active", tone: "ok" },
        { field: "Indexation", value: "Consumer price index, yearly", status: "Due 1 Apr", tone: "due" },
        { field: "IFRS 16 valuation", value: "Liability and right-of-use asset", status: "Posted", tone: "ok" },
        { field: "Renewal option", value: "Notice by 30 Sep 2030", status: "Tracked", tone: "ok" },
      ],
    },
    pointers: ["RE-FX", "RE Classic", "C4RE", "IFRS 16", "ASC 842"],
    details: [
      "Implementation of RE-FX and C4RE, and RE Classic to RE-FX migration",
      "IFRS 16 and ASC 842 valuation, postings and disclosures",
      "Contracts, indexation, renewals and service-charge settlement",
    ],
    stats: [
      { value: "100,000+", label: "lease contracts managed in RE-FX" },
      { value: "10,000+", label: "leases live in 180 days for a US retailer" },
      { value: "12+", label: "RE-FX projects delivered", placeholder: true },
    ],
  },
  {
    id: "ps", photo: "/images/hero/project-site.webp", photoFocus: "88% 50%", title: "Project Systems", href: "/sap/project-systems/", link: "Explore PS",
    text: "We implement, migrate and support capital projects in SAP PS, from WBS design to settlement into assets.",
    panel: {
      kind: "wbs", caption: "Capital project", title: "Office refit P-1000", result: "Within budget, settled to assets monthly",
      rows: [
        { code: "P-1000", name: "Office refit", budget: 100, actual: 62 },
        { code: "P-1000.1", name: "Design", budget: 20, actual: 20, child: true },
        { code: "P-1000.2", name: "Civil works", budget: 50, actual: 34, child: true },
        { code: "P-1000.3", name: "Fit-out", budget: 30, actual: 8, child: true },
      ],
    },
    pointers: ["WBS", "Networks", "Budgets", "Settlement"],
    details: [
      "Project profiles, WBS and network design, milestones and status",
      "Cost planning, budgets and availability control",
      "Open projects moved to S/4HANA with budgets and commitments",
    ],
    stats: [
      { value: "20,000+", label: "WBS elements migrated" },
      { value: "5,000+", label: "capital projects moved to S/4HANA", placeholder: true },
      { value: "8+", label: "PS projects delivered", placeholder: true },
    ],
  },
  {
    id: "fico", photo: "/images/hero/fico-coins.webp", title: "Finance (FICO)", href: "/sap/fico/", link: "Explore FICO",
    text: "We configure, migrate and support SAP FICO, the finance core that leases and projects post into.",
    panel: {
      kind: "ledger", caption: "General ledger", title: "Period 12 postings", result: "Leases and projects balance in Finance",
      columns: ["Account", "Debit €", "Credit €"], total: "51,500",
      rows: [
        { account: "Lease liability", source: "RE-FX", debit: "8,200" },
        { account: "Interest expense", source: "RE-FX", debit: "1,300" },
        { account: "Landlord payable", source: "RE-FX", credit: "9,500" },
        { account: "Asset under construction", source: "PS", debit: "42,000" },
        { account: "Project settlement", source: "PS", credit: "42,000" },
      ],
    },
    pointers: ["GL", "CO", "Asset Accounting", "Lease integration"],
    details: [
      "General ledger, AP, AR, bank, tax and period-end close",
      "Cost centres, internal orders, allocations and asset accounting",
      "S/4HANA Finance migration, reconciled at every mock cycle",
    ],
    stats: [
      { value: "100%", label: "IFRS 16-compliant lease accounting for a US retailer" },
      { value: "2M+", label: "finance line items migrated", placeholder: true },
      { value: "10+", label: "FICO projects delivered", placeholder: true },
    ],
  },
  {
    id: "migration", photo: "/images/hero/data-migration-lights.webp", title: "SAP Data Migration Expertise", href: "/migration/", link: "Explore migration",
    text: "We plan, extract, cleanse, load and reconcile data for every SAP module, from legacy or ECC to S/4HANA.",
    panel: {
      kind: "load", caption: "Mock load 2", title: "ECC to S/4HANA", result: "Correct the source, then load again",
      columns: ["Object", "Loaded / source", "Status"],
      rows: [
        { object: "Business partners", source: "1,240", loaded: "1,240", status: "Matched", tone: "ok" },
        { object: "GL balances", source: "310", loaded: "310", status: "Matched", tone: "ok" },
        { object: "Open projects", source: "86", loaded: "86", status: "Matched", tone: "ok" },
        { object: "Lease contracts", source: "428", loaded: "426", status: "2 to fix", tone: "warn" },
      ],
    },
    pointers: ["SAP BODS", "Syniti ADM", "Syniti ADMM", "SAP Migration Cockpit"],
    details: [
      "Data audit, mapping, cleansing, mock loads and cutover",
      "Master data, finance, procurement, assets, projects and leases",
      "Greenfield, brownfield, selective and carve-out programmes",
    ],
    stats: [
      { value: "Zero", label: "data loss at cutover for an Australian utility" },
      { value: "50M+", label: "records migrated", placeholder: true },
      { value: "15+", label: "migration projects delivered", placeholder: true },
    ],
  },
];

/** One service by its id, for the pages that repeat its panel or stats. */
export function heroService(id: string) {
  const s = heroServices.find((h) => h.id === id);
  if (!s) throw new Error(`No home hero service "${id}"`);
  return s;
}
