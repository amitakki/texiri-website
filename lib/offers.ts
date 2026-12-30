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

/** The contact page's headline for a link that names only an enquiry type (content decision R35). */
export const TYPE_HEADLINES: Record<EnquiryType, string> = {
  "RE-FX & lease accounting": "Tell us about your RE-FX contracts.",
  "Project Systems": "Tell us about your capital projects.",
  "Finance (FICO)": "Tell us what your finance team needs.",
  "Data migration (Syniti / BODS)": "Tell us about your migration to S/4HANA.",
  "2Klicks demo": "Tell us about the data you want to load with 2Klicks.",
  "AI for SAP": "Tell us which SAP work you want AI to help with.",
  "Support or consultants": "Tell us where your SAP system needs support.",
  Careers: "Tell us about the role you're looking for.",
  Other: "Tell us what you're working on.",
};

/** Headlines for buttons that open the form without choosing an enquiry type (`?topic=`). */
export const TOPIC_HEADLINES: Record<string, string> = {
  expert: "Talk to an SAP expert.",
  partner: "Partner with us on a community initiative.",
};

/** Plain links to the contact page, such as the footer's, keep this one. */
export const CONTACT_HEADLINE = "Tell us about your RE-FX, PS or FICO landscape.";

/** The specific offers the brief names. Each one preselects an enquiry type and starts the message for the visitor. */
export const OFFERS = {
  "migration-assessment": { label: "Book a migration assessment", type: "migration", message: "I'd like to book a free migration assessment.", headline: "Tell us about your migration to S/4HANA." },
  "migration-architect": { label: "Talk to a migration architect", type: "migration", message: "I'd like to talk to a migration architect.", headline: "Tell our migration architect about your data." },
  "refx-health-check": { label: "Book a RE-FX health check", type: "refx", message: "I'd like to book a RE-FX health check.", headline: "Tell us about the RE-FX system you want checked." },
  "re-classic-assessment": { label: "Book a RE Classic to RE-FX assessment", type: "refx", message: "I'd like to book a RE Classic to RE-FX assessment.", headline: "Tell us about your move from RE Classic to RE-FX." },
  "ps-migration-assessment": { label: "Book a PS migration assessment", type: "ps", message: "I'd like to book a PS migration assessment.", headline: "Tell us about the projects you need to migrate." },
  "ps-consultant": { label: "Talk to a PS consultant", type: "ps", message: "I'd like to talk to a Project Systems consultant.", headline: "Tell us what your capital projects need." },
  "finance-migration-assessment": { label: "Book a finance migration assessment", type: "fico", message: "I'd like to book a finance migration assessment.", headline: "Tell us about your finance migration." },
  "fico-consultant": { label: "Talk to a FICO consultant", type: "fico", message: "I'd like to talk to a FICO consultant.", headline: "Tell us what your finance team needs." },
  support: { label: "Talk about support", type: "support", message: "I'd like to talk about support for our SAP system.", headline: "Tell us where your SAP system needs support." },
  consultant: { label: "Request a consultant", type: "support", message: "I'd like to request a consultant. Skills and dates:", headline: "Tell us the skills and dates you need." },
  "ai-workshop": { label: "Book a 1-day AI-for-SAP workshop", type: "ai", message: "I'd like to book a 1-day AI-for-SAP workshop.", headline: "Tell us which processes your AI workshop should cover." },
} as const satisfies Record<string, { label: string; type: TypeKey; message: string; headline: string }>;

export type OfferKey = keyof typeof OFFERS;

/** Link to the contact form with the offer's enquiry type preselected and its message started. */
export const offerHref = (key: OfferKey) => `/contact/?type=${OFFERS[key].type}&offer=${key}`;

/** `{ label, href }` for buttons and CTA bands. */
export const offer = (key: OfferKey) => ({ label: OFFERS[key].label, href: offerHref(key) });
