import { z } from "zod";

/** The enquiry types on the contact form (specialist repositioning, Dec 2026). */
export const ENQUIRY_TYPES = [
  "RE-FX & lease accounting",
  "Project Systems",
  "Finance (FICO)",
  "Data migration (Syniti / BODS)",
  "2Klicks demo",
  "AI for SAP",
  "Support or consultants",
  "Careers",
  "Other",
] as const;

export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

/** Optional qualifying question: the system the enquiry is about. */
export const CURRENT_SYSTEMS = ["ECC", "S/4HANA", "C4RE", "Other"] as const;

const freeMail = /@(gmail|googlemail|yahoo|ymail|rediffmail|hotmail|outlook|live|msn|icloud|me|aol|proton|protonmail)\./i;

/** Personal mailbox providers. Not blocked: shown as a soft hint and flagged in the notification. */
export const isFreeMail = (email: string) => freeMail.test(email);

/** Shared by the client form and the server action — one schema, both sides. */
export const enquirySchema = z.object({
  name: z.string().trim().min(1, "Enter your full name.").max(120),
  email: z.string().trim().email("Enter a valid email, like name@company.com.").max(200),
  company: z.string().trim().min(1, "Enter your company name.").max(160),
  role: z.string().trim().max(120).optional().or(z.literal("")),
  type: z.enum(ENQUIRY_TYPES, { errorMap: () => ({ message: "Choose what your enquiry is about." }) }),
  currentSystem: z.enum(CURRENT_SYSTEMS).optional().or(z.literal("")),
  /** A month, as the browser's month input sends it ("2027-06"). */
  targetGoLive: z.string().trim().regex(/^\d{4}-\d{2}$/, "Choose a month, or leave this empty.").optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  message: z.string().trim().max(4000).optional().or(z.literal("")),
  consent: z.literal(true, { errorMap: () => ({ message: "Please accept the Privacy Policy so we can reply." }) }),
});

export type Enquiry = z.infer<typeof enquirySchema>;
