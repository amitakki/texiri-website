/** One stat on a hero card. `placeholder` marks a made-up sample number: it shows a SAMPLE badge until the real one is supplied. */
export type HeroStat = { value: string; label: string; placeholder?: boolean };
export type HeroService = { id: string; title: string; text: string; image: string; /** Tailwind object-position class, when the subject is not in the middle. */ imagePosition?: string; pointers: string[]; /** What we do, in three lines, from the service pages. */ details: string[]; stats: HeroStat[]; href: string; link: string };

/**
 * The home hero carousel: one card per service (content decision R31). To confirm a sample stat, correct its value and
 * delete its `placeholder` flag. The photos are public domain (CC0); sources in docs/visual-asset-brief.md.
 * The stats without the flag are already published elsewhere on the site.
 */
export const heroServices: HeroService[] = [
  {
    id: "re-fx", title: "RE-FX & Lease Accounting", href: "/sap/re-fx/", link: "Explore RE-FX",
    text: "We implement, migrate and support real estate portfolios and lease accounting on ECC, S/4HANA or C4RE.",
    image: "/images/hero/re-fx.webp",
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
    id: "ps", title: "Project Systems", href: "/sap/project-systems/", link: "Explore PS",
    text: "We implement, migrate and support capital projects in SAP PS, from WBS design to settlement into assets.",
    image: "/images/hero/project-systems.webp",
    imagePosition: "object-bottom",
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
    id: "fico", title: "Finance (FICO)", href: "/sap/fico/", link: "Explore FICO",
    text: "We configure, migrate and support SAP FICO, the finance core that leases and projects post into.",
    image: "/images/hero/fico-coins.webp",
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
    id: "migration", title: "SAP Data Migration Expertise", href: "/migration/", link: "Explore migration",
    text: "We plan, extract, cleanse, load and reconcile data for every SAP module, from legacy or ECC to S/4HANA.",
    image: "/images/hero/data-migration-lights.webp",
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
