import { collectErrors } from "@/lib/forms";
import { LIMITS, roleInputSchema, uniqueSlug, type Role, type RoleInput, type RolesDoc, type Team } from "./schema";

/** Pure changes to the roles document, used by the admin actions (app/admin/actions.ts). Unit-tested. */
export type OpResult = { ok: true; doc: RolesDoc; role?: Role } | { ok: false; error: string; errors?: Record<string, string> };

const fail = (error: string, errors?: Record<string, string>): OpResult => ({ ok: false, error, errors });

/** Reads the role form. Checkbox lists arrive as several values; empty number and date fields mean "not set". */
export function parseRoleForm(form: { get(name: string): unknown; getAll(name: string): unknown[] }):
  { ok: true; input: RoleInput } | { ok: false; errors: Record<string, string> } {
  const str = (k: string) => String(form.get(k) ?? "");
  const openings = str("openings").trim();
  const closingDate = str("closingDate").trim();
  const r = roleInputSchema.safeParse({
    title: str("title"),
    teamId: str("teamId"),
    locations: form.getAll("locations").map(String),
    exp: str("exp"),
    skills: str("skills"),
    summary: str("summary"),
    employmentType: str("employmentType"),
    openings: openings === "" ? null : Number(openings),
    closingDate: closingDate === "" ? null : closingDate,
    description: str("description").replace(/\r\n/g, "\n"),
    published: str("published") === "on" || str("published") === "true",
  });
  return r.success ? { ok: true, input: r.data } : { ok: false, errors: collectErrors(r.error.issues) };
}

/**
 * Adds a role (id null) or updates one. A new role is posted today. The address follows the title: a changed title
 * gets a new slug, and the old address then redirects to /careers/.
 */
export function upsertRole(doc: RolesDoc, id: string | null, input: RoleInput, opts: { today: string; newId: () => string }): OpResult {
  if (!doc.teams.some((t) => t.id === input.teamId)) return fail("Nothing was saved: fix the fields marked below.", { teamId: "Choose a team." });
  const others = doc.roles.filter((r) => r.id !== id);
  if (id === null) {
    if (doc.roles.length >= LIMITS.roles) return fail(`There can be at most ${LIMITS.roles} job openings. Delete old ones first.`);
    const role: Role = { ...input, id: opts.newId(), slug: uniqueSlug(input.title, others.map((r) => r.slug)), postedAt: opts.today };
    return { ok: true, doc: { ...doc, roles: [role, ...doc.roles] }, role };
  }
  const current = doc.roles.find((r) => r.id === id);
  if (!current) return fail("This job opening no longer exists. Someone may have deleted it.");
  const slug = input.title === current.title ? current.slug : uniqueSlug(input.title, others.map((r) => r.slug));
  const role: Role = { ...current, ...input, slug };
  return { ok: true, doc: { ...doc, roles: doc.roles.map((r) => (r.id === id ? role : r)) }, role };
}

export function deleteRole(doc: RolesDoc, id: string): OpResult {
  if (!doc.roles.some((r) => r.id === id)) return fail("This job opening no longer exists.");
  return { ok: true, doc: { ...doc, roles: doc.roles.filter((r) => r.id !== id) } };
}

export function setPublished(doc: RolesDoc, id: string, published: boolean): OpResult {
  const role = doc.roles.find((r) => r.id === id);
  if (!role) return fail("This job opening no longer exists.");
  const next = { ...role, published };
  return { ok: true, doc: { ...doc, roles: doc.roles.map((r) => (r.id === id ? next : r)) }, role: next };
}

function teamNameProblem(doc: RolesDoc, name: string, exceptId?: string): string | null {
  const n = name.trim();
  if (!n) return "Enter a team name.";
  if (n.length > LIMITS.team) return `Keep the team name under ${LIMITS.team} characters.`;
  if (doc.teams.some((t) => t.id !== exceptId && t.name.toLowerCase() === n.toLowerCase())) return `There is already a team called ${n}.`;
  return null;
}

export function addTeam(doc: RolesDoc, name: string, newId: () => string): OpResult {
  if (doc.teams.length >= LIMITS.teams) return fail(`There can be at most ${LIMITS.teams} teams.`);
  const problem = teamNameProblem(doc, name);
  if (problem) return fail(problem);
  const team: Team = { id: newId(), name: name.trim() };
  return { ok: true, doc: { ...doc, teams: [...doc.teams, team] } };
}

export function renameTeam(doc: RolesDoc, id: string, name: string): OpResult {
  if (!doc.teams.some((t) => t.id === id)) return fail("This team no longer exists.");
  const problem = teamNameProblem(doc, name, id);
  if (problem) return fail(problem);
  return { ok: true, doc: { ...doc, teams: doc.teams.map((t) => (t.id === id ? { ...t, name: name.trim() } : t)) } };
}

/** A team still used by a role can't be deleted: the message names those roles. */
export function deleteTeam(doc: RolesDoc, id: string): OpResult {
  const team = doc.teams.find((t) => t.id === id);
  if (!team) return fail("This team no longer exists.");
  const using = doc.roles.filter((r) => r.teamId === id);
  if (using.length) {
    return fail(`${team.name} can't be deleted while ${using.length === 1 ? "this job opening uses" : "these job openings use"} it. Move ${using.length === 1 ? "it" : "them"} to another team first: ${using.map((r) => r.title).join(", ")}.`);
  }
  return { ok: true, doc: { ...doc, teams: doc.teams.filter((t) => t.id !== id) } };
}

/** The roles shown on the site: published only, newest first (ties keep the stored order). */
export function publishedRoles(doc: RolesDoc): Role[] {
  return doc.roles
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => r.published)
    .sort((a, b) => b.r.postedAt.localeCompare(a.r.postedAt) || a.i - b.i)
    .map(({ r }) => r);
}

/** Every role for the admin list, newest first, hidden ones included. */
export function allRolesNewestFirst(doc: RolesDoc): Role[] {
  return doc.roles.map((r, i) => ({ r, i })).sort((a, b) => b.r.postedAt.localeCompare(a.r.postedAt) || a.i - b.i).map(({ r }) => r);
}

export const teamName = (doc: Pick<RolesDoc, "teams">, id: string) => doc.teams.find((t) => t.id === id)?.name ?? "—";
