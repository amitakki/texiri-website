import { z } from "zod";
import { LIMITS } from "./limits";

/**
 * The photo manifest: every photo the admin page manages (/admin/), stored as JSON in Vercel Blob.
 *
 * - `life` is Life at Texiri on Careers: six fixed slots, each a photo set (a caption and 1–4 photos shown as a
 *   carousel). The first slot is shown large.
 * - `office` and `learners` are photo sets too (About and Contact; Shambhavi 108).
 * - `founder` and `santosh` hold exactly one portrait each.
 * - `csrEvents` are listed newest first by date.
 */

const text = (label: string, max: number) => z.string().trim().min(1, `${label} is missing`).max(max, `${label} is too long (max ${max} characters)`);

const photoObject = z.object({
    id: z.string().min(1),
    src: z.string().min(1),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    alt: text("Description for screen readers (alt text)", 400),
    caption: text("Caption", 140),
    /** Everyone recognisable agreed; written parent or school consent for children. */
    consent: z.boolean(),
    /** A stand-in illustration from public/images/placeholders/, shown with a badge. */
    placeholder: z.literal(true).optional(),
  });
const consentGiven = (p: { placeholder?: true; consent: boolean }) => Boolean(p.placeholder || p.consent);
const consentIssue = { message: "Consent isn't confirmed", path: ["consent"] };

export const photoSchema = photoObject.refine(consentGiven, consentIssue);

/**
 * A photo in a set or a CSR event: no caption or alt text of its own. The set's caption or the event's title
 * describes it (setPhotoAlt, csrPhotoAlt), so only consent is asked for.
 */
export const plainPhotoSchema = photoObject.extend({ alt: z.string().max(400), caption: z.string().max(140) }).refine(consentGiven, consentIssue);

/** A caption with 1–4 photos, shown as a carousel. A placeholder illustration stands in until the first real photo. */
export const photoSetSchema = z
  .object({
    id: z.string().min(1),
    caption: text("Caption", 140),
    photos: z.array(plainPhotoSchema).min(1, "Needs at least 1 photo").max(LIMITS.setMax, `At most ${LIMITS.setMax} photos`),
  })
  .superRefine((s, ctx) => {
    if (s.photos.length > 1 && s.photos.some((p) => p.placeholder)) {
      ctx.addIssue({ code: "custom", message: "A placeholder can't sit next to real photos", path: ["photos"] });
    }
  });

export type PhotoSet = z.infer<typeof photoSetSchema>;

export type Photo = z.infer<typeof photoSchema>;
export type SpotKey = "office" | "learners";
export type PortraitKey = "founder" | "santosh";

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

export const csrEventSchema = z
  .object({
    id: z.string().min(1),
    title: text("Event title", 120),
    /** yyyy-mm-dd; shown as "15 August 2026". */
    date: z.string(),
    place: text("Place", 80),
    summary: text("Summary", 900),
    hidden: z.boolean(),
    photos: z.array(plainPhotoSchema).max(LIMITS.csrMax, `An event can have at most ${LIMITS.csrMax} photos`),
    /** One of the two example events shipped before the first real one. Read-only in the admin. */
    placeholder: z.literal(true).optional(),
  })
  .superRefine((e, ctx) => {
    if (!e.placeholder && !isoDate.test(e.date)) ctx.addIssue({ code: "custom", message: "Date is missing", path: ["date"] });
    if (!e.hidden && e.photos.length < LIMITS.csrMin) {
      ctx.addIssue({ code: "custom", message: `Needs at least ${LIMITS.csrMin} photos to be shown (has ${e.photos.length}). Add photos or hide the event.`, path: ["photos"] });
    }
  });

export type CsrEvent = z.infer<typeof csrEventSchema>;

export const manifestSchema = z
  .object({
    /** Increases by one on every publish; a publish based on an older version is refused. */
    version: z.number().int().nonnegative(),
    updatedAt: z.string(),
    life: z.array(photoSetSchema).length(LIMITS.lifeSlots, `Life at Texiri has exactly ${LIMITS.lifeSlots} slots`),
    office: photoSetSchema,
    learners: photoSetSchema,
    founder: photoSchema,
    santosh: photoSchema,
    csrEvents: z.array(csrEventSchema),
  })
  .superRefine((m, ctx) => {
    const ids = allPhotos(m).map((p) => p.id);
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", message: "The same photo appears twice", path: ["life"] });
  });

export type PhotoManifest = z.infer<typeof manifestSchema>;

export const spotLabels: Record<SpotKey, string> = { office: "Office building", learners: "Shambhavi 108 learners" };

/** Every photo in the manifest, wherever it sits. */
export function allPhotos(m: Pick<PhotoManifest, "life" | "office" | "learners" | "founder" | "santosh" | "csrEvents">): Photo[] {
  return [...photoSets(m).flatMap((s) => s.photos), m.founder, m.santosh, ...m.csrEvents.flatMap((e) => e.photos)];
}

/** Every photo set: the six Life at Texiri slots, then the office building and Shambhavi 108. */
export function photoSets(m: Pick<PhotoManifest, "life" | "office" | "learners">): PhotoSet[] {
  return [...m.life, m.office, m.learners];
}

/** Real photos in a set (a placeholder doesn't count). */
export function realCount(s: PhotoSet) {
  return s.photos.filter((p) => !p.placeholder).length;
}

/** Human-readable problems that block a publish, one per line. */
export function manifestProblems(m: unknown): string[] {
  const parsed = manifestSchema.safeParse(m);
  if (parsed.success) return [];
  const draft = m as Partial<PhotoManifest>;
  return [...new Set(parsed.error.issues.map((i) => describeIssue(i.path, i.message, draft)))];
}

const sectionNames: Record<string, string> = { life: "Life at Texiri", office: "Office building", learners: "Shambhavi 108", founder: "Founder portrait", santosh: "Santosh portrait", csrEvents: "CSR" };

function describeIssue(path: (string | number)[], message: string, m: Partial<PhotoManifest>): string {
  const [section, index, field, photoIndex] = path;
  const name = sectionNames[String(section)] ?? String(section);
  if (section === "csrEvents" && typeof index === "number") {
    const title = m.csrEvents?.[index]?.title?.trim() || `event ${index + 1}`;
    if (field === "photos" && typeof photoIndex === "number") return `CSR "${title}", photo ${photoIndex + 1}: ${message}`;
    return `CSR "${title}": ${message}`;
  }
  if (section === "life" && typeof index === "number") {
    const caption = m.life?.[index]?.caption?.trim() || `slot ${index + 1}`;
    if (field === "photos" && typeof photoIndex === "number") return `${name}, "${caption}", photo ${photoIndex + 1}: ${message}`;
    return `${name}, "${caption}": ${message}`;
  }
  if ((section === "office" || section === "learners") && index === "photos" && typeof field === "number") return `${name}, photo ${field + 1}: ${message}`;
  return `${name}: ${message}`;
}

/** Screen-reader text for a photo in a set: its caption, plus "photo 2 of 3" when there are several. */
export function setPhotoAlt(caption: string, index: number, count: number) {
  return count > 1 ? `${caption}, photo ${index + 1} of ${count}` : caption;
}

/** A set's photos ready to show: alt text from the set's caption unless the photo has its own. */
export function setDisplayPhotos(s: PhotoSet): Photo[] {
  return s.photos.map((p, i) => ({ ...p, alt: p.alt.trim() || setPhotoAlt(s.caption, i, s.photos.length), caption: s.caption }));
}

/** Screen-reader text for a CSR photo, from its event: "Tree planting, 15 August 2026, photo 2 of 4". */
export function csrPhotoAlt(e: Pick<CsrEvent, "title" | "date">, index: number, count: number) {
  const date = formatEventDate(e.date);
  return `${e.title}${date ? `, ${date}` : ""}, photo ${index + 1} of ${count}`;
}

/** A CSR event's photos ready to show: alt text from the event unless the photo has its own, and no captions. */
export function csrDisplayPhotos(e: CsrEvent): Photo[] {
  return e.photos.map((p, i) => ({ ...p, alt: p.alt.trim() || csrPhotoAlt(e, i, e.photos.length), caption: p.placeholder ? p.caption : "" }));
}

/** "2026-08-15" → "15 August 2026". Anything else is returned as it is. */
export function formatEventDate(date: string) {
  if (!isoDate.test(date)) return date;
  const [y, mo, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, mo - 1, d)).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
