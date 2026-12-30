/**
 * Illustrations and diagrams, with their alt text. Photos (Life at Texiri, office, Shambhavi 108, portraits, CSR) are not
 * here: they are managed on the hidden admin page (/admin/) and stored in the photo manifest (lib/photos/).
 * `placeholder` would mark a stand-in illustration (shown with a badge); none is left.
 */
export type SiteImageData = { src: string; alt: string; placeholder?: true };

// Generated illustrations accepted as final (no badge); scripts/generate-placeholder-images.mjs writes them here.
const art = (name: string) => `/images/illustrations/${name}.svg`;

export const images = {
  // Content decision IMG4: supplied workflow diagram (1672×941, sample data only).
  dataMigration: { src: "/images/sap/data-migration-architecture.svg", alt: "Architecture diagram of an SAP data migration. Data is extracted from SAP ECC 6.0, legacy systems and Excel or CSV files into Syniti ADM or SAP BODS staging, where it is profiled, cleansed, mapped, transformed and validated. It is then simulated and loaded into S/4HANA through Migration Cockpit staging tables and migration objects, or through IDocs and BAPIs: business partners, materials, finance balances, assets and equipment, projects and RE-FX contracts. Record counts and values are reconciled and mock loads repeat until they match. Business data owners agree the rules, correct errors and sign off each mock load and the cutover." },
  // The same diagram stacked top to bottom for phones (scripts/illustrations-migration.mjs).
  dataMigrationMobile: { src: "/images/sap/data-migration-architecture-mobile.svg", alt: "Architecture diagram of an SAP data migration. Data is extracted from SAP ECC 6.0, legacy systems and Excel or CSV files into Syniti ADM or SAP BODS staging, where it is profiled, cleansed, mapped, transformed and validated. It is then simulated and loaded into S/4HANA through Migration Cockpit staging tables and migration objects, or through IDocs and BAPIs: business partners, materials, finance balances, assets and equipment, projects and RE-FX contracts. Record counts and values are reconciled and mock loads repeat until they match. Business data owners agree the rules, correct errors and sign off each mock load and the cutover." },
  // Content decisions I3 / IMG10: the generated illustrations are the final article covers.
  articleEcc: { src: art("article-ecc-2027"), alt: "Illustration: a calendar showing December 2027 next to a clock" },
  articleRefx: { src: art("article-refx"), alt: "Illustration: office buildings and a lease document" },
  // Article #5 (founder brief, Dec 2026): cover and hero, scripts/illustrations-lease-sync-article.mjs. Sample data.
  articleLeaseSync: { src: art("article-lease-sync"), alt: "Illustration with sample data: a lease agreement is read by AI and compared with one SAP RE-FX contract. The lease end date (31.03.2031 in clause 3.1, 31.03.2030 in RE-FX) and the notice period (6 months in side letter clause 2, 3 months in RE-FX) are flagged; rent indexation and the landlord match. Two mismatches, each with its clause, go to review." },
  // AI for SAP page (scripts/illustrations-ai-page.mjs). Records and questions in them are sample data.
  aiLeaseSync: { src: art("ai-use-lease-sync"), alt: "Illustration with sample data: AI compares a lease with its RE-FX contract and flags two different end dates." },
  aiSupport: { src: art("ai-use-support"), alt: "Illustration with sample data: a user asks how to renew a lease and the assistant answers from process docs and past tickets." },
  aiMigrationCheck: { src: art("ai-use-migration-check"), alt: "Illustration with sample data: AI checks a mapped record before the load, passes the company code and cost centre, and flags a missing tax code." },
  aiGovernance: { src: art("ai-governance"), alt: "Illustration: inside your environment the AI proposes, a person approves, then it is posted to SAP, and every answer is logged." },
  // Illustrations inside the ECC 2027 article (scripts/illustrations-ecc-article.mjs). Numbers in them are sample data.
  eccHero: { src: art("ecc-article-hero"), alt: "Illustration: business partner records from SAP ECC 6.0 checked against rules agreed with data owners. A duplicate and a record with no city are flagged before clean data moves into S/4HANA, with 31 December 2027 marked on a calendar." },
  eccSupport: { src: art("ecc-article-support"), alt: "Illustration: SAP support for ECC steps down. Mainstream maintenance to 31 December 2027, optional extended maintenance from 2028 to 2030 at two percentage points more, then customer-specific maintenance with no new legal changes." },
  eccQueue: { src: art("ecc-article-queue"), alt: "Illustration: six ECC systems queue towards an S/4HANA doorway staffed by two people, between markers for the end of 2027 and the end of 2030." },
  eccMockLoad: { src: art("ecc-article-mock-load"), alt: "Illustration with sample data: mock load 2 extracts 10,000 records, loads 9,412 and rejects 588: 312 for an unmapped custom field, 204 for a duplicate business partner and 72 for open items that do not reconcile." },
  eccFixAtSource: { src: art("ecc-article-fix-at-source"), alt: "Illustration: fixing a duplicate partner in each load file repeats the same fix every mock cycle; fixing it once in ECC means every extract starts clean." },
  eccMockCycles: { src: art("ecc-article-mock-cycles"), alt: "Illustration with sample data: the extract, cleanse, load and reconcile cycle repeats, and rejected records fall from 2,140 in mock 1 to 588, then 41, then none at the dress rehearsal." },
  eccKlicks: { src: art("ecc-article-2klicks"), alt: "Illustration: a 2Klicks Excel template is downloaded from SAP ECC, updated, validated and uploaded to correct data in bulk now, and the same templates load the data into S/4HANA later." },
  // Illustrations inside the RE-FX after go-live article (scripts/illustrations-refx-article.mjs). Numbers in them are sample data.
  refxHero: { src: art("refx-article-hero"), alt: "Illustration with sample data: after go-live, a renewal, a late CPI publication, a store closure and a move to a new company change an SAP RE-FX lease contract. Its lease term is not reassessed, the index is missing, the cost centre is locked and the company code is wrong, so the period-end IFRS 16 valuation shows warnings and three posting errors." },
  refxDrift: { src: art("refx-article-drift"), alt: "Illustrative chart, not measured data: after go-live, the share of contracts with complete, current data falls step by step at renewals, CPI updates, a reorganisation, year-end and store closures when there is no routine, and stays close to 100% with a monthly routine." },
  refxDriftPoints: { src: art("refx-article-drift-points"), alt: "Illustration: six places lease data drifts on a lease contract: term and options, index and rent, modifications posted as new contracts, valuation setup, reorganisations, and business partners and custom fields." },
  refxPeriodEnd: { src: art("refx-article-period-end"), alt: "Illustration with sample data: an October 2026 valuation run selects 1,240 contracts, posts 1,198 and fails on 42: 18 for a locked cost centre, 11 for missing index points, 9 for a condition with no valuation rule and 4 for a posting into a closed period." },
  refxRoutine: { src: art("refx-article-routine"), alt: "Illustration: a monthly cycle around the close: exception checks in week 3, fixes at the source by data owners in week 4, posting and valuation at the close, and reconciliation by finance three days after." },
  refxReorg: { src: art("refx-article-reorg"), alt: "Illustration: contracts, rental objects and buildings move from company code 1000 to company code 2000 through one 2Klicks template, validated before posting, with every change recorded in standard SAP change documents." },
  refxKlicks: { src: art("refx-article-2klicks"), alt: "Illustration with sample data: RE-FX business entities, buildings, properties, rental objects, contracts and contract offers are downloaded to a 2Klicks template, updated and validated (1,180 rows valid, 12 flagged for a missing index), then uploaded and posted in SAP with change documents." },
} satisfies Record<string, SiteImageData>;

/**
 * Shambhavi 108 programme logo (supplied Dec 2026 as a JPG on white), trimmed and with the white made transparent so it
 * sits straight on the orange of Careers and /careers/shambhavi-108/.
 */
export const shambhaviLogo = { src: "/images/logos/shambhavi-108.webp", width: 1200, height: 567 } as const;

/**
 * Stock photos of the kind of place or equipment a service or case study is about: never the client's own site, and nothing
 * with a readable brand. All CC0; sources in docs/visual-asset-brief.md.
 */
const photo = (name: string, alt: string): SiteImageData => ({ src: `/images/${name}.webp`, alt });
export const photos = {
  offices: photo("hero/re-fx", "Glass office towers against a blue sky"),
  construction: photo("hero/project-systems", "Tower cranes over a building under construction"),
  coins: photo("hero/fico-coins", "Coins spread across a table"),
  serverRoom: photo("photos/server-room", "Rows of server racks in a data centre"),
  mall: photo("photos/shopping-mall", "Inside a shopping mall, with lit shop windows"),
  pylon: photo("photos/electricity-pylon", "An electricity pylon against a blue sky"),
  telecomTower: photo("photos/telecom-tower", "A telecom tower with antennas above a valley"),
  singapore: photo("photos/singapore-skyline", "The Singapore skyline across the bay"),
  headphones: photo("photos/headphones", "Headphones on a desk"),
  keyboard: photo("photos/laptop-keyboard", "Close-up of a laptop keyboard"),
};
