"use server";

import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin/guard";
import { loginLimiter } from "@/lib/admin/login-limit";
import { checkAdminPassword } from "@/lib/admin/password";
import { adminConfigured, createSessionToken, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/admin/session";
import { clientIp } from "@/lib/forms";
import { manifestProblems, type PhotoManifest } from "@/lib/photos/schema";
import { isRateLimited } from "@/lib/rate-limit";
import { publishPhotos, PublishConflictError, storageDriver } from "@/lib/photos/store";
import { applySettingsForm, type SettingKey } from "@/lib/settings/definitions";
import { readSavedSettingsFresh, writeSavedSettings } from "@/lib/settings/store";
import { verifyTurnstile } from "@/lib/turnstile";
import { addTeam, deleteRole, deleteTeam, parseRoleForm, renameTeam, setPublished, upsertRole, type OpResult } from "@/lib/roles/ops";
import { todayInIndia, type RolesDoc } from "@/lib/roles/schema";
import { readRolesFresh, RolesConflictError, writeRoles } from "@/lib/roles/store";

export type LoginState = { error: string } | null;

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: "The admin page isn't set up on this deployment (ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET)." };
  const ip = clientIp(await headers());
  const tooMany = { error: "Too many sign-in attempts. Please wait 10 minutes and try again." };
  // Always on, in this instance's memory (lib/admin/login-limit.ts); plus the forms' Upstash limit once configured.
  if (loginLimiter.isBlocked(ip)) return tooMany;
  if (await isRateLimited("admin-login", ip)) return tooMany;
  // Vercel variables only, never the admin settings: a wrong saved key mustn't lock everyone out of /admin/.
  if (!(await verifyTurnstile(String(form.get("cf-turnstile-response") ?? ""), ip, { envOnly: true }))) return { error: "We couldn't verify the request. Please try again." };
  if (!(await checkAdminPassword(String(form.get("password") ?? "")))) {
    loginLimiter.recordFailure(ip);
    return { error: "That password isn't right." };
  }
  loginLimiter.recordSuccess(ip);

  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/admin", maxAge: SESSION_SECONDS,
  });
  redirect("/admin/");
}

export async function logout() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/admin" });
  redirect("/admin/login/");
}

export type PublishResult =
  | { ok: true; manifest: PhotoManifest }
  | { ok: false; problems: string[]; conflict?: boolean; signedOut?: boolean };

export async function publish(draftJson: string, expectedVersion: number): Promise<PublishResult> {
  if (!(await isAdmin())) return { ok: false, signedOut: true, problems: ["Your session has ended. Sign in again; your draft is kept on this device."] };
  let draft: unknown;
  try {
    draft = JSON.parse(draftJson);
  } catch {
    return { ok: false, problems: ["The draft couldn't be read. Reload the page."] };
  }
  const problems = manifestProblems({ ...(draft as object), version: expectedVersion + 1, updatedAt: new Date().toISOString() });
  if (problems.length) return { ok: false, problems };
  try {
    return { ok: true, manifest: await publishPhotos(draft, expectedVersion) };
  } catch (e) {
    if (e instanceof PublishConflictError) {
      return { ok: false, conflict: true, problems: ["Someone else published photo changes after you opened this page. Reload to see them, then make your changes again."] };
    }
    console.error("[admin] publish failed:", e);
    return { ok: false, problems: ["Publishing failed. Please try again in a minute."] };
  }
}

export type SettingsState = { errors?: Partial<Record<SettingKey, string>>; message?: string } | null;

/** Saves the settings tab. Takes effect at once (cached values are refreshed); no deployment is needed. */
export async function saveSettings(_: SettingsState, form: FormData): Promise<SettingsState> {
  if (!(await isAdmin())) return { message: "Your session has ended. Sign in again." };
  if (storageDriver() === "none") return { message: "Storage isn't configured on this deployment (BLOB_READ_WRITE_TOKEN), so settings can't be saved." };
  const fields = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]));
  const current = await readSavedSettingsFresh();
  const { next, errors } = applySettingsForm(current.values, fields, process.env);
  if (Object.keys(errors).length) return { errors, message: "Nothing was saved: fix the fields marked below." };
  try {
    await writeSavedSettings(next);
  } catch (e) {
    console.error("[admin] saving settings failed:", e);
    return { message: "Saving failed. Please try again in a minute." };
  }
  redirect("/admin/?tab=settings&saved=1");
}

// ── Job openings (/admin/?tab=jobs) ────────────────────────────────────────────────────────────────────────────────
// Each change is saved at once and the Careers pages update within seconds. Every action re-checks the session and
// that nobody else saved since the page was opened (the hidden `version` field).

export type RolesState = { message?: string; errors?: Record<string, string> } | null;

const ROLES_TAB = "/admin/?tab=jobs";

/** Loads the latest roles, applies `change`, and saves; returns a message for the form on any problem. */
async function changeRoles(form: FormData, change: (doc: RolesDoc) => OpResult): Promise<{ ok: true } | { ok: false; state: RolesState }> {
  if (!(await isAdmin())) return { ok: false, state: { message: "Your session has ended. Sign in again." } };
  if (storageDriver() === "none") return { ok: false, state: { message: "Storage isn't configured on this deployment (BLOB_READ_WRITE_TOKEN), so job openings can't be saved." } };
  const version = Number(form.get("version"));
  try {
    const current = await readRolesFresh();
    if (current.version !== version) throw new RolesConflictError();
    const result = change(current);
    if (!result.ok) return { ok: false, state: { message: result.error, errors: result.errors } };
    await writeRoles(result.doc, version);
    return { ok: true };
  } catch (e) {
    if (e instanceof RolesConflictError) return { ok: false, state: { message: "Someone else changed the job openings after you opened this page. Reload to see their changes, then try again." } };
    console.error("[admin] saving roles failed:", e);
    return { ok: false, state: { message: "Saving failed. Please try again in a minute." } };
  }
}

/** Adds a role (no `id`) or saves the edited one. */
export async function saveRole(_: RolesState, form: FormData): Promise<RolesState> {
  const parsed = parseRoleForm(form);
  if (!parsed.ok) return { errors: parsed.errors, message: "Nothing was saved: fix the fields marked below." };
  const id = String(form.get("id") ?? "") || null;
  const r = await changeRoles(form, (doc) => upsertRole(doc, id, parsed.input, { today: todayInIndia(), newId: randomUUID }));
  if (!r.ok) return r.state;
  redirect(`${ROLES_TAB}&done=${id ? "saved" : "added"}`);
}

/** Show, hide or delete one role (the `intent` button that was pressed). */
export async function roleAction(_: RolesState, form: FormData): Promise<RolesState> {
  const id = String(form.get("id") ?? "");
  const intent = String(form.get("intent") ?? "");
  if (!["show", "hide", "delete"].includes(intent)) return { message: "Unknown action." };
  const r = await changeRoles(form, (doc) => (intent === "delete" ? deleteRole(doc, id) : setPublished(doc, id, intent === "show")));
  if (!r.ok) return r.state;
  redirect(`${ROLES_TAB}&done=${intent === "delete" ? "deleted" : intent === "show" ? "shown" : "hidden"}`);
}

/** Add, rename or delete a team. A team that a role still uses can't be deleted. */
export async function teamAction(_: RolesState, form: FormData): Promise<RolesState> {
  const id = String(form.get("id") ?? "");
  const name = String(form.get("name") ?? "");
  const intent = String(form.get("intent") ?? "");
  const change = (doc: RolesDoc): OpResult =>
    intent === "add" ? addTeam(doc, name, randomUUID) : intent === "rename" ? renameTeam(doc, id, name) : intent === "delete" ? deleteTeam(doc, id) : { ok: false, error: "Unknown action." };
  const r = await changeRoles(form, change);
  if (!r.ok) return r.state;
  redirect(`${ROLES_TAB}&done=team-${intent}`);
}
