// Case studies. Clients stay unnamed (content decision P4). Rewritten to the founder's specialist-repositioning brief
// (Dec 2026): each one leads with its module and outcome, and follows the brief's case-study template.
import type { testimonials } from "./company";
import { photos, type SiteImageData } from "./images";
import { offer } from "./offers";
import { DEMO_HREF } from "./site";

/** The module filter chips on /case-studies/. */
export const CASE_MODULES = ["RE-FX", "PS", "FICO", "Migration", "2Klicks"] as const;
export type CaseModule = (typeof CASE_MODULES)[number];

export type CaseStudy = {
  slug: string;
  /** False keeps the page live at its URL but out of every list, related link and the sitemap (content decision D11). */
  listed: boolean;
  /** A stock photo of the industry or place, never of the client. */
  photo?: SiteImageData;
  /** <title> for search results (max 51 characters; the site adds " | Texiri"). */
  seoTitle: string;
  /** Card and link title: module and outcome first. */
  cardTitle: string;
  /** The case page's h1: the outcome, with its number. */
  headline: string;
  modules: CaseModule[];
  /** Tags shown after the modules, such as "RE Classic" or "IFRS 16". */
  extraTags?: string[];
  industry: string;
  region?: string;
  metric: string;
  metricLabel: string;
  summary: string;
  snapshot: [string, string][];
  challenge: string[];
  /** Optional named problem areas under the challenge. */
  challengeAreas?: { t: string; d: string }[];
  whatWeDid: string[];
  /** Headline numbers for the results block. */
  numbers?: [string, string][];
  results: { t: string; d: string }[];
  testimonial?: keyof typeof testimonials;
  cta: { title: string; offer: { label: string; href: string } };
  related: { label: string; href: string }[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "retail-usa",
    seoTitle: "IFRS 16 Lease Accounting in SAP RE-FX: US Retailer",
    listed: true,
    photo: photos.mall,
    cardTitle: "IFRS 16 lease accounting in SAP RE-FX for a leading US retailer",
    headline: "A leading US retailer went live on SAP RE-FX with 10,000+ leases in 180 days.",
    modules: ["RE-FX", "FICO"],
    extraTags: ["IFRS 16"],
    industry: "Retail",
    region: "USA",
    metric: "10,000+",
    metricLabel: "leases live in 180 days",
    summary: "SAP RE-FX implemented across leasing, contracts, valuations and accounting, with IFRS 16-compliant lease accounting, custom dashboards and workflow automation.",
    snapshot: [["Client", "Leading US retailer"], ["Region", "USA"], ["Modules", "SAP RE-FX, integrated with Finance"], ["Portfolio", "10,000+ leases"], ["Duration", "180 days"]],
    challenge: [
      "The retailer ran its real estate and leasing on an outdated system that could not scale with the portfolio.",
      "Getting to IFRS 16-compliant lease accounting was difficult, and vendor and contract management was inefficient.",
    ],
    whatWeDid: [
      "Implemented SAP RE-FX across leasing, contracts, valuations and accounting.",
      "Set up IFRS 16-compliant lease accounting, integrated with Finance.",
      "Built custom analytics dashboards for real-time decisions.",
      "Automated workflows for vendor and contract operations.",
    ],
    numbers: [["10,000+", "leases live"], ["180 days", "to go-live"], ["100%", "IFRS 16-compliant lease accounting"]],
    results: [
      { t: "Live in 180 days", d: "10,000+ leases running in SAP RE-FX." },
      { t: "IFRS 16-compliant", d: "Lease accounting fully compliant with IFRS 16." },
      { t: "Better operations", d: "Better vendor performance and timely procurement cycles." },
    ],
    testimonial: "retail",
    cta: { title: "Running RE-FX on ECC? Let's look at your contracts before the 2027 deadline does.", offer: offer("refx-health-check") },
    related: [{ label: "RE-FX & Lease Accounting", href: "/sap/re-fx/" }, { label: "Finance (FICO)", href: "/sap/fico/" }],
  },
  {
    slug: "utility-australia",
    seoTitle: "SAP PS & Finance to S/4HANA: Australian Utility",
    listed: true,
    photo: photos.pylon,
    cardTitle: "Project Systems and Finance data migrated to S/4HANA for a top Australian utility",
    headline: "A top Australian utility moved its Project Systems, Plant Maintenance and Finance data to S/4HANA, with 20,000+ WBS elements migrated and zero data loss.",
    modules: ["PS", "FICO", "Migration"],
    industry: "Utilities",
    region: "Australia",
    metric: "20,000+",
    metricLabel: "WBS elements migrated, zero data loss at cutover",
    summary: "Data migrated from complex legacy systems into S/4HANA, covering Project Systems, Plant Maintenance, Supply Chain and Finance, with operations running throughout.",
    snapshot: [["Client", "Top Australian utility"], ["Region", "Australia"], ["Scope", "Legacy systems to SAP S/4HANA: Project Systems, Plant Maintenance, Supply Chain and Finance"], ["Tools", "SAP BODS · Syniti ADM"], ["Result", "20,000+ WBS elements migrated, zero data loss at cutover"]],
    challenge: [
      "The utility's legacy data structures were highly complex, and the mapping between the old systems and S/4HANA was unclear.",
      "Inconsistent data carried a high risk of errors at cutover, in a business that could not stop operating while it moved.",
    ],
    whatWeDid: [
      "Mapped the data between the legacy systems and S/4HANA with the business teams.",
      "Ran the migration with SAP BODS and Syniti ADM.",
      "Covered Project Systems, Plant Maintenance, Supply Chain and Finance.",
    ],
    numbers: [["20,000+", "WBS elements migrated"], ["Zero", "data loss at cutover"], ["4", "SAP areas migrated"]],
    results: [
      { t: "Zero data loss", d: "20,000+ WBS elements migrated, with nothing lost at cutover." },
      { t: "Operations kept running", d: "A smooth cutover, with operations running throughout." },
      { t: "Fewer errors, lower cost", d: "A significant reduction in migration errors, and lower running costs from clean, standard data." },
    ],
    testimonial: "utility",
    cta: { title: "Moving capital projects to S/4HANA? Start with the open ones.", offer: offer("ps-migration-assessment") },
    related: [{ label: "Project Systems", href: "/sap/project-systems/" }, { label: "Finance (FICO)", href: "/sap/fico/" }, { label: "SAP data migration", href: "/migration/" }],
  },
  {
    slug: "telecom-refx-2klicks",
    seoTitle: "RE-FX Mass Updates with 2Klicks: Telecom Case",
    listed: true,
    photo: photos.telecomTower,
    cardTitle: "RE-FX contract updates cut from days to hours for a telecom operator",
    headline: "A telecom operator now updates RE-FX contract conditions, terms and renewals in hours instead of days.",
    modules: ["RE-FX", "2Klicks"],
    industry: "Telecom",
    metric: "Days → hours",
    metricLabel: "conditions, terms and renewals updated in hours, not days",
    summary: "With 2Klicks, the operator's business team updates rents, conditions, terms and renewal options across hundreds of RE-FX contracts in one run, with no custom programs.",
    snapshot: [["Client", "Telecom operator"], ["Portfolio", "17,000+ RE-FX lease contracts, mainly network site, tower and retail shop leases"], ["System", "SAP RE-FX on S/4HANA"], ["Tool", "2Klicks"], ["Result", "Contract updates cut from days to hours"]],
    challenge: [
      "The operator's lease portfolio changes constantly. Rents are revised, indexation terms change, contracts are extended and renewal options are exercised across hundreds of contracts at a time.",
      "In standard RE-FX each change was keyed in contract by contract, or needed a custom program with specs, development, testing and transports. A single round of condition updates or renewals took the team days, and every manual entry risked an error flowing into lease accounting.",
    ],
    whatWeDid: [
      "Installed 2Klicks inside the operator's SAP system: no new programs, no transports for each change.",
      "Set up dynamic templates for contracts, conditions, terms and renewal options, including the operator's custom fields.",
      "The business team now downloads the contracts in scope with their current conditions and values into Excel.",
      "They update rents, condition amounts, validity dates, notice and renewal terms in the spreadsheet, where they can filter, check and sign off in bulk.",
      "2Klicks validates the file and uploads it back, updating every contract in one run.",
      "Every change is recorded in standard SAP change documents, so auditors and the lease accounting team can trace it.",
    ],
    results: [
      { t: "Days to hours", d: "Condition, term and renewal updates that used to take days now take hours." },
      { t: "No development", d: "No custom programs, specs or transports for each mass change." },
      { t: "Fewer errors", d: "Changes are reviewed in Excel before upload, and validated before they reach SAP." },
      { t: "Full audit trail", d: "Every update is visible in SAP change documents." },
    ],
    cta: { title: "See 2Klicks on your own RE-FX contracts.", offer: { label: "Request a 2Klicks demo", href: DEMO_HREF } },
    related: [{ label: "2Klicks", href: "/2klicks/" }, { label: "RE-FX & Lease Accounting", href: "/sap/re-fx/" }],
  },
  {
    slug: "singapore-re-classic-to-re-fx",
    seoTitle: "RE Classic to RE-FX Migration: Singapore Telecom",
    listed: true,
    photo: photos.singapore,
    cardTitle: "RE Classic to RE-FX migration for a leading telecom operator in Singapore",
    headline: "A leading telecom operator in Singapore moved its real estate portfolio from RE Classic to RE-FX, with clean data from day one.",
    modules: ["RE-FX", "Migration"],
    extraTags: ["RE Classic"],
    industry: "Telecom",
    region: "Singapore",
    metric: "8,000+",
    metricLabel: "contracts converted in 4 months",
    summary: "SAP's standard RE Classic to RE-FX conversion, refined so frequency terms, partners and conditions were cleaned as they moved and cash flows reconciled after conversion.",
    snapshot: [["Client", "Leading telecom operator"], ["Region", "Singapore"], ["Scope", "SAP RE Classic to SAP RE-FX conversion"], ["Portfolio", "8,000+ contracts, mainly network site, tower and office leases"], ["Approach", "SAP standard conversion, with a refined approach"], ["Duration", "4 months, 4 mock cycles"]],
    challenge: [
      "RE Classic does not store real estate data in a structured way. Payment terms, partners and conditions sit across objects in ways that don't line up with the RE-FX data model, and years of manual changes had added inconsistencies.",
      "SAP provides a standard approach for converting RE Classic to RE-FX, but run as delivered it would have carried those inconsistencies straight into RE-FX. Four areas needed particular care.",
    ],
    challengeAreas: [
      { t: "Frequency terms", d: "Payment frequencies and due dates are held differently in RE Classic. They had to be consolidated into clean RE-FX frequency terms without changing what tenants and landlords pay." },
      { t: "Partner assignments", d: "Business partners were duplicated or assigned inconsistently across contracts and objects, and had to be mapped to the right RE-FX roles." },
      { t: "Conditions", d: "Condition types, amounts and validity periods were fragmented and had to be rationalised into the RE-FX condition structure." },
      { t: "Cash flow after conversion", d: "RE-FX regenerates the cash flow for each contract. It had to match RE Classic exactly, with no duplicate or missing postings for periods already posted." },
    ],
    whatWeDid: [
      "Analysed the RE Classic data before conversion and agreed cleansing rules with the business for each problem area.",
      "Fine-tuned SAP's standard conversion approach so data was cleaned and restructured as it moved, rather than corrected afterwards.",
      "Mapped and consolidated frequency terms, so each contract carried clean, consistent payment schedules in RE-FX.",
      "De-duplicated business partners and rebuilt partner assignments with the correct RE-FX roles.",
      "Rationalised conditions into the RE-FX condition types, with validity periods aligned to the contract terms.",
      "Regenerated and reconciled cash flows contract by contract against RE Classic, and set the first posting dates so no period was posted twice.",
      "Ran mock conversions until reconciliation was clean, then cut over without disrupting rent payments and postings.",
    ],
    numbers: [["8,000+", "contracts converted"], ["500", "business partners de-duplicated"], ["4", "mock cycles, completed in 4 months"]],
    results: [
      { t: "Successful migration", d: "From RE Classic to RE-FX across the Singapore portfolio." },
      { t: "Cleaner data than the source", d: "Consolidated frequency terms, de-duplicated partners and rationalised conditions." },
      { t: "Cash flows reconciled", d: "After conversion, with no duplicate or missing postings." },
      { t: "Ready for what comes next", d: "The operator's real estate data now sits on RE-FX, the path to S/4HANA and IFRS 16 lease accounting." },
    ],
    cta: { title: "Still on RE Classic? Book a RE Classic to RE-FX assessment.", offer: offer("re-classic-assessment") },
    related: [{ label: "RE Classic to RE-FX migration", href: "/sap/re-fx/#re-classic" }, { label: "SAP data migration", href: "/migration/" }],
  },
  {
    // Kept live at its URL but unlisted and not indexed (content decision D11): EAM is outside the specialist focus.
    slug: "oil-gas-eam",
    seoTitle: "SAP EAM, APM & SSAM Asset Management Case",
    listed: false,
    cardTitle: "Digital asset management with SAP EAM, APM and SSAM",
    headline: "Digital asset management with SAP EAM, APM and SSAM for an oil and gas operator.",
    modules: [],
    industry: "Oil & Gas",
    metric: "3",
    metricLabel: "SAP asset solutions working as one: APM, EAM/PM and SSAM",
    summary: "Predictive maintenance for a large, ageing asset base across upstream, midstream and refining, starting with control valves.",
    snapshot: [["Industry", "Oil & Gas"], ["Solutions", "SAP APM, EAM / PM and SSAM"], ["First use case", "Control valve predictive maintenance"]],
    challenge: [
      "A large, ageing asset base across upstream, midstream and refining carried the risk of unplanned shutdowns affecting production and safety.",
      "Earlier detection was needed on pumps, compressors and valves.",
    ],
    whatWeDid: [
      "SAP APM: health monitoring, FMEA/RCM and anomaly detection.",
      "SAP EAM/PM: planning, spare parts and work orders.",
      "SAP SSAM: mobile field work, inspections and offline use.",
    ],
    results: [
      { t: "Reliability", d: "Higher asset reliability, with fewer unplanned shutdowns." },
      { t: "Cost", d: "Lower maintenance costs and better use of spare parts." },
      { t: "Safety", d: "Improved safety, compliance and sustainability." },
    ],
    cta: { title: "Planning something similar? Talk to the team that delivered it.", offer: offer("migration-assessment") },
    related: [],
  },
];

export const listedCaseStudies = caseStudies.filter((c) => c.listed);
export const caseHref = (c: Pick<CaseStudy, "slug">) => `/case-studies/${c.slug}/`;
export const caseBySlug = (slug: string) => caseStudies.find((c) => c.slug === slug);
/** "RE-FX · FICO · Retail · USA": the tag line on cards and case pages. */
export const caseTagLine = (c: CaseStudy) => [...c.modules, ...(c.extraTags ?? []), c.industry, c.region].filter(Boolean).join(" · ");
