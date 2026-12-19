import { z } from "zod";
import { LOCATIONS, type LocationId } from "./roles/schema";

/**
 * Job applications from the role pages (/careers/roles/<slug>/) and the general application (/careers/apply/).
 * Client-safe: shared by components/JobApplicationForm.tsx and app/actions/jobs.ts. The CV is emailed as an
 * attachment and never stored on the site.
 */

/** Vercel accepts at most 4.5 MB per request, so the CV is capped at 4 MB to leave room for the other fields. */
export const CV_MAX_BYTES = 4 * 1024 * 1024;
export const CV_EXTENSIONS = ["pdf", "doc", "docx"] as const;
export type CvExtension = (typeof CV_EXTENSIONS)[number];
export const CV_ACCEPT = ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const CV_MIME: Record<CvExtension, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const req = (max: number, message: string) => z.string().trim().min(1, message).max(max, `Keep it under ${max} characters.`);
const optional = (schema: z.ZodType<string>) => z.union([z.literal(""), schema]).optional().transform((v) => v ?? "");

export const jobApplicationSchema = z.object({
  name: req(120, "Enter your full name."),
  email: z.string().trim().email("Enter a valid email, like you@example.com.").max(200),
  phone: z.string().trim().min(1, "Enter your phone number.").max(30).regex(/^[+\d][\d\s()-]{6,}$/, "Enter a phone number, like +91 98765 43210."),
  city: req(120, "Enter the city you live in now."),
  workLocations: z.array(z.enum(LOCATIONS.map((l) => l.id) as [LocationId, ...LocationId[]])).min(1, "Tick where you can work from."),
  experience: z.coerce.number({ invalid_type_error: "Enter your total years of experience, e.g. 3 or 0 for a fresher." })
    .min(0, "Enter 0 or more.").max(60, "Enter your total years of experience."),
  employer: req(120, "Enter your current employer, or write Fresher."),
  jobTitle: req(120, "Enter your current job title, or write Fresher."),
  noticePeriod: req(60, "Enter your notice period, e.g. 30 days or Immediate."),
  currentCtc: req(60, "Enter your current CTC, e.g. ₹6 LPA, or 0 for a fresher."),
  expectedCtc: req(60, "Enter your expected CTC, e.g. ₹8 LPA."),
  linkedin: optional(z.string().trim().max(300).url("Paste the full address, starting with https://").refine((u) => /^https?:\/\//i.test(u), "Paste the full address, starting with https://")),
  coverNote: optional(z.string().trim().max(2000, "Keep it under 2,000 characters.")),
  consent: z.literal(true, { errorMap: () => ({ message: "Please accept the Privacy Policy so we can consider your application." }) }),
});
export type JobApplication = z.infer<typeof jobApplicationSchema>;

/** Reads the text fields of the form (checkbox lists arrive as several values). */
export function applicationInput(form: { get(name: string): unknown; getAll(name: string): unknown[] }) {
  const str = (k: string) => String(form.get(k) ?? "");
  return {
    name: str("name"), email: str("email"), phone: str("phone"), city: str("city"),
    workLocations: form.getAll("workLocations").map(String),
    experience: str("experience").trim() === "" ? undefined : str("experience").trim(),
    employer: str("employer"), jobTitle: str("jobTitle"), noticePeriod: str("noticePeriod"),
    currentCtc: str("currentCtc"), expectedCtc: str("expectedCtc"), linkedin: str("linkedin"), coverNote: str("coverNote"),
    consent: form.get("consent") === "on",
  };
}

export const cvExtension = (name: string): CvExtension | null => {
  const ext = name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];
  return (CV_EXTENSIONS as readonly string[]).includes(ext ?? "") ? (ext as CvExtension) : null;
};

/** Name, size and type checks, done in the browser before sending and again on the server. */
export function cvFileProblem(file: { name: string; size: number; type?: string } | null | undefined): string | null {
  if (!file || file.size === 0) return "Attach your CV (PDF or Word).";
  const ext = cvExtension(file.name);
  if (!ext) return "Your CV must be a PDF or Word file (.pdf, .doc or .docx).";
  // Browsers report Word files inconsistently (or not at all), so only a clearly different type is refused.
  if (file.type && file.type !== CV_MIME[ext] && file.type !== "application/octet-stream" && !(ext !== "pdf" && /word|officedocument/.test(file.type))) {
    return "Your CV must be a PDF or Word file (.pdf, .doc or .docx).";
  }
  if (file.size > CV_MAX_BYTES) return `Your CV is ${(file.size / 1024 / 1024).toFixed(1)} MB; the limit is 4 MB. Please send a smaller file, e.g. save it as PDF.`;
  return null;
}

const startsWith = (bytes: Uint8Array, sig: number[]) => sig.every((b, i) => bytes[i] === b);

/** Server-side check that the file really is what its name says (PDF, legacy Word, or a DOCX zip). */
export function cvContentMatches(ext: CvExtension, bytes: Uint8Array): boolean {
  if (ext === "pdf") return startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]); // %PDF-
  if (ext === "doc") return startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]); // OLE compound file
  return startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]); // PK zip (DOCX)
}

/** "CV - Asha Rao.pdf": a predictable, safe name for the attachment. */
export function cvAttachmentName(applicant: string, ext: CvExtension): string {
  const clean = applicant.normalize("NFKD").replace(/[^\p{L}\p{N} .'-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 60);
  return `CV - ${clean || "applicant"}.${ext}`;
}
