import type { EnquiryType } from "./enquiry";

/**
 * The `?type=` keys the contact page understands. Old keys from earlier links (`ai-review`, `partner`) still resolve.
 * Read on the client by components/ContactEnquiryForm.tsx.
 */
export const TYPE_PARAM: Record<string, EnquiryType> = {
  refx: "RE-FX & lease accounting",
  ps: "Project Systems",
  fico: "Finance (FICO)",
  migration: "Data migration (Syniti / BODS)",
  "2klicks": "2Klicks demo",
  ai: "AI for SAP",
  support: "Support or consultants",
  careers: "Careers",
  other: "Other",
  "ai-review": "AI for SAP",
  partner: "Other",
};

type TypeKey = keyof typeof TYPE_PARAM;

/** The specific offers the brief names. Each one preselects an enquiry type and starts the message for the visitor. */
export const OFFERS = {
  "migration-assessment": { label: "Book a migration assessment", type: "migration", message: "I'd like to book a free migration assessment." },
  "migration-architect": { label: "Talk to a migration architect", type: "migration", message: "I'd like to talk to a migration architect." },
  "refx-health-check": { label: "Book a RE-FX health check", type: "refx", message: "I'd like to book a RE-FX health check." },
  "re-classic-assessment": { label: "Book a RE Classic to RE-FX assessment", type: "refx", message: "I'd like to book a RE Classic to RE-FX assessment." },
  "ps-migration-assessment": { label: "Book a PS migration assessment", type: "ps", message: "I'd like to book a PS migration assessment." },
  "ps-consultant": { label: "Talk to a PS consultant", type: "ps", message: "I'd like to talk to a Project Systems consultant." },
  "finance-migration-assessment": { label: "Book a finance migration assessment", type: "fico", message: "I'd like to book a finance migration assessment." },
  "fico-consultant": { label: "Talk to a FICO consultant", type: "fico", message: "I'd like to talk to a FICO consultant." },
  support: { label: "Talk about support", type: "support", message: "I'd like to talk about support for our SAP system." },
  consultant: { label: "Request a consultant", type: "support", message: "I'd like to request a consultant. Skills and dates:" },
  "ai-workshop": { label: "Book a 1-day AI-for-SAP workshop", type: "ai", message: "I'd like to book a 1-day AI-for-SAP workshop." },
} as const satisfies Record<string, { label: string; type: TypeKey; message: string }>;

export type OfferKey = keyof typeof OFFERS;

/** Link to the contact form with the offer's enquiry type preselected and its message started. */
export const offerHref = (key: OfferKey) => `/contact/?type=${OFFERS[key].type}&offer=${key}`;

/** `{ label, href }` for buttons and CTA bands. */
export const offer = (key: OfferKey) => ({ label: OFFERS[key].label, href: offerHref(key) });
