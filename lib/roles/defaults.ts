import type { Role, RolesDoc, Team } from "./schema";

/**
 * Used until the first save on /admin/?tab=jobs: the six evergreen roles drafted in Dec 2026 (content decision R15),
 * which the founder is to confirm or correct. All are posted on the day they were drafted, so newest-first keeps this
 * order.
 */
const teams: Team[] = [
  { id: "sap", name: "SAP" },
  { id: "migration", name: "Migration" },
  { id: "development", name: "Development" },
  { id: "ai", name: "AI" },
];

const base = { locations: ["vijayapura", "navi-mumbai"], employmentType: "full-time", openings: null, closingDate: null, description: "", published: true, postedAt: "2026-12-12" } as const;

const roles: Role[] = [
  { ...base, locations: [...base.locations], id: "re-fx-consultant", slug: "re-fx-consultant", teamId: "sap", title: "RE-FX Consultant", exp: "3+ years in SAP RE-FX", skills: "RE-FX master data and contracts, conditions, IFRS 16 / ASC 842 lease accounting, integration with FI-AA", summary: "Implement, migrate and support SAP RE-FX for lease portfolios on ECC, S/4HANA and C4RE, and run mass changes with 2Klicks." },
  { ...base, locations: [...base.locations], id: "ps-consultant", slug: "ps-consultant", teamId: "sap", title: "PS Consultant", exp: "3+ years in SAP Project Systems", skills: "WBS and network design, budgets and availability control, results analysis, settlement to assets", summary: "Design and support capital projects in SAP Project Systems, and move open projects to S/4HANA with their budgets and settlement rules." },
  { ...base, locations: [...base.locations], id: "fico-consultant", slug: "fico-consultant", teamId: "sap", title: "FICO Consultant", exp: "3+ years in SAP FI/CO", skills: "General ledger, AP/AR, controlling, new asset accounting, RE-FX and PS integration with Finance", summary: "Configure and support SAP Finance where it meets RE-FX and PS, and reconcile balances through S/4HANA migrations." },
  { ...base, locations: [...base.locations], id: "data-migration-consultant", slug: "data-migration-consultant-syniti-adm-sap-bods", teamId: "migration", title: "Data Migration Consultant (Syniti ADM / SAP BODS)", exp: "2+ years in SAP data migration", skills: "Syniti ADM / ADMM or SAP Data Services, mapping, cleansing, loading and reconciliation, SQL", summary: "Plan, build and run data migrations to S/4HANA across SAP modules, from mapping to signed reconciliation." },
  { ...base, locations: [...base.locations], id: "abap-developer", slug: "abap-developer-re-fx-ps-fi", teamId: "development", title: "ABAP Developer (RE-FX / PS / FI)", exp: "3+ years in ABAP", skills: "ABAP, RAP, Fiori/UI5, SAP BTP, clean-core extensions", summary: "Build clean-core extensions for RE-FX, PS and FICO, and help develop 2Klicks." },
  { ...base, locations: [...base.locations], id: "ai-engineer", slug: "ai-engineer-sap-data", teamId: "ai", title: "AI Engineer (SAP data)", exp: "2+ years building with LLMs or machine learning", skills: "Python, LLM applications, document extraction; SAP data structures an advantage", summary: "Build the AI agents we use with RE-FX: keeping lease documents and RE-FX in sync, and answering RE-FX users' questions." },
];

export const defaultRolesDoc: RolesDoc = { version: 0, updatedAt: "2026-12-12T00:00:00.000Z", teams, roles };
