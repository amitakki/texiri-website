import { z } from "zod";

/**
 * Open roles on /careers/, edited on /admin/?tab=jobs. One document holds the teams and the roles; it is stored as a
 * versioned JSON file shared by every environment (./store.ts). Client-safe: no Node APIs here.
 */
export const LOCATIONS = [
  { id: "vijayapura", label: "Vijayapura" },
  { id: "navi-mumbai", label: "Navi Mumbai" },
  { id: "remote", label: "Remote" },
] as const;
export type LocationId = (typeof LOCATIONS)[number]["id"];

export const EMPLOYMENT_TYPES = [
  { id: "full-time", label: "Full-time", schema: "FULL_TIME" },
  { id: "contract", label: "Contract", schema: "CONTRACTOR" },
  { id: "internship", label: "Internship", schema: "INTERN" },
  { id: "part-time", label: "Part-time", schema: "PART_TIME" },
] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number]["id"];

export const LIMITS = { title: 100, short: 200, summary: 400, skills: 600, description: 8000, team: 40, teams: 20, roles: 100 } as const;

const text = (max: number, required: string) => z.string().trim().min(1, required).max(max, `Keep it under ${max} characters.`);
const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const realDate = (v: string) => isoDate.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v);

export const teamSchema = z.object({
  id: z.string().min(1).max(60),
  name: text(LIMITS.team, "Enter a team name."),
});
export type Team = z.infer<typeof teamSchema>;

/** The fields an admin edits. id, slug and postedAt are set by the server. */
export const roleInputSchema = z.object({
  title: text(LIMITS.title, "Enter the role title."),
  teamId: z.string().min(1, "Choose a team."),
  locations: z.array(z.enum(LOCATIONS.map((l) => l.id) as [LocationId, ...LocationId[]])).min(1, "Tick at least one location.")
    .transform((ls) => LOCATIONS.map((l) => l.id).filter((id) => ls.includes(id))),
  exp: text(LIMITS.short, "Enter the experience needed, e.g. 3+ years in SAP RE-FX."),
  skills: text(LIMITS.skills, "List the main skills."),
  summary: text(LIMITS.summary, "Write a one-line summary."),
  employmentType: z.enum(EMPLOYMENT_TYPES.map((t) => t.id) as [EmploymentType, ...EmploymentType[]], { errorMap: () => ({ message: "Choose the employment type." }) }),
  openings: z.number().int("Enter a whole number.").min(1, "At least 1, or leave it empty.").max(999).nullable(),
  closingDate: z.string().refine(realDate, "Use a real date.").nullable(),
  description: z.string().trim().max(LIMITS.description, `Keep it under ${LIMITS.description} characters.`),
  published: z.boolean(),
});
export type RoleInput = z.infer<typeof roleInputSchema>;

export const roleSchema = roleInputSchema.extend({
  id: z.string().min(1).max(60),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  postedAt: z.string().refine(realDate, "Use a real date."),
});
export type Role = z.infer<typeof roleSchema>;

export const rolesDocSchema = z.object({
  version: z.number().int().min(0),
  updatedAt: z.string(),
  teams: z.array(teamSchema).max(LIMITS.teams),
  roles: z.array(roleSchema).max(LIMITS.roles),
}).superRefine((doc, ctx) => {
  const teamIds = new Set<string>();
  const teamNames = new Set<string>();
  for (const t of doc.teams) {
    if (teamIds.has(t.id)) ctx.addIssue({ code: "custom", message: `Two teams share the id ${t.id}.` });
    if (teamNames.has(t.name.toLowerCase())) ctx.addIssue({ code: "custom", message: `There are two teams called ${t.name}.` });
    teamIds.add(t.id);
    teamNames.add(t.name.toLowerCase());
  }
  const ids = new Set<string>();
  const slugs = new Set<string>();
  for (const r of doc.roles) {
    if (ids.has(r.id)) ctx.addIssue({ code: "custom", message: `Two roles share the id ${r.id}.` });
    if (slugs.has(r.slug)) ctx.addIssue({ code: "custom", message: `Two roles share the address ${r.slug}.` });
    if (!teamIds.has(r.teamId)) ctx.addIssue({ code: "custom", message: `"${r.title}" belongs to a team that doesn't exist.` });
    ids.add(r.id);
    slugs.add(r.slug);
  }
});
export type RolesDoc = z.infer<typeof rolesDocSchema>;

/** URL-safe form of a title: "ABAP Developer (RE-FX / PS)" → "abap-developer-re-fx-ps". */
export function slugify(title: string): string {
  const s = title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
  return s || "role";
}

/** A slug for the title that no other role uses: adds -2, -3… when it is taken. */
export function uniqueSlug(title: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const base = slugify(title);
  if (!used.has(base)) return base;
  for (let n = 2; ; n++) if (!used.has(`${base}-${n}`)) return `${base}-${n}`;
}

export const roleHref = (r: Pick<Role, "slug">) => `/careers/roles/${r.slug}/`;
export const locationLabel = (id: LocationId) => LOCATIONS.find((l) => l.id === id)?.label ?? id;
export const employmentLabel = (id: EmploymentType) => EMPLOYMENT_TYPES.find((t) => t.id === id)?.label ?? id;

/** "Vijayapura or Navi Mumbai", "Vijayapura, Navi Mumbai or Remote". */
export function formatLocations(ids: readonly LocationId[]): string {
  const labels = ids.map(locationLabel);
  return labels.length <= 1 ? (labels[0] ?? "") : `${labels.slice(0, -1).join(", ")} or ${labels[labels.length - 1]}`;
}

/** "12 Dec 2026" for a YYYY-MM-DD date. */
export const formatDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Today in India, as YYYY-MM-DD (the posted date of a new role). */
export const todayInIndia = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
