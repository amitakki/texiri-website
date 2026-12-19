"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { saveRole, type RolesState } from "@/app/admin/actions";
import { EMPLOYMENT_TYPES, LIMITS, LOCATIONS, type Role, type Team } from "@/lib/roles/schema";
import { Note } from "./RolesAdmin";

const field = "min-h-11 w-full border-2 border-rule bg-ground px-3 font-normal aria-[invalid=true]:border-accent-700 disabled:opacity-50";
const errCls = "m-0 text-sm font-bold text-accent-800";

/** Add or edit one role. Saving takes effect at once; a hidden role is kept here but left off the Careers page. */
export function RoleForm({ role, teams, version, readOnly }: { role: Role | null; teams: Team[]; version: number; readOnly: boolean }) {
  const [state, action, pending] = useActionState<RolesState, FormData>(saveRole, null);
  const errors = state?.errors ?? {};
  const a = (k: string) => ({ id: `role-${k}`, name: k, disabled: readOnly, "aria-invalid": errors[k] ? true : undefined, "aria-describedby": `role-${k}-help role-${k}-error` });
  const Err = ({ k }: { k: string }) => <p id={`role-${k}-error`} className={errCls}>{errors[k]}</p>;
  const Help = ({ k, children }: { k: string; children: React.ReactNode }) => <p id={`role-${k}-help`} className="m-0 text-sm text-muted">{children}</p>;

  // Submitting through onSubmit (not <form action>) stops React 19 resetting the fields when the server returns errors.
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-[880px] flex-col gap-6 pb-32">
      <input type="hidden" name="version" value={version} />
      {role && <input type="hidden" name="id" value={role.id} />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="m-0 text-[clamp(1.25rem,2vw,1.5rem)]">{role ? `Edit job opening: ${role.title}` : "Add a job opening"}</h3>
        <Link href="/admin/?tab=jobs" className="font-bold">← Back to all job openings</Link>
      </div>
      {role && <p className="m-0 text-sm text-muted">Changing the title changes the job opening&apos;s web address; the old address then opens the Careers page.</p>}

      <div className="flex flex-col gap-2">
        <label htmlFor="role-title" className="font-bold">Job title *</label>
        <input {...a("title")} defaultValue={role?.title} maxLength={LIMITS.title} className={field} />
        <Help k="title">For example: RE-FX Consultant.</Help>
        <Err k="title" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="role-teamId" className="font-bold">Team *</label>
          <select {...a("teamId")} defaultValue={role?.teamId ?? ""} className={field}>
            <option value="">Choose a team</option>
            {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <Help k="teamId">Add or rename teams on the list of job openings.</Help>
          <Err k="teamId" />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="role-employmentType" className="font-bold">Employment type *</label>
          <select {...a("employmentType")} defaultValue={role?.employmentType ?? "full-time"} className={field}>
            {EMPLOYMENT_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
          <Help k="employmentType">Shown on the job opening and sent to Google Jobs.</Help>
          <Err k="employmentType" />
        </div>
      </div>

      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" aria-invalid={errors.locations ? true : undefined} aria-describedby="role-locations-help role-locations-error">
        <legend className="mb-1 p-0 font-bold">Location *</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {LOCATIONS.map((l) => (
            <label key={l.id} className="flex min-h-11 items-center gap-2">
              <input type="checkbox" name="locations" value={l.id} defaultChecked={role ? role.locations.includes(l.id) : l.id !== "remote"} disabled={readOnly} className="size-5" />{l.label}
            </label>
          ))}
        </div>
        <Help k="locations">Tick every place the job can be based. Applicants choose from these.</Help>
        <Err k="locations" />
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="role-exp" className="font-bold">Experience *</label>
          <input {...a("exp")} defaultValue={role?.exp} maxLength={LIMITS.short} className={field} />
          <Help k="exp">For example: 3+ years in SAP RE-FX.</Help>
          <Err k="exp" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="role-openings" className="font-bold">Openings</label>
            <input {...a("openings")} type="number" inputMode="numeric" min={1} max={999} defaultValue={role?.openings ?? ""} className={field} />
            <Help k="openings">Optional.</Help>
            <Err k="openings" />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="role-closingDate" className="font-bold">Apply by</label>
            <input {...a("closingDate")} type="date" defaultValue={role?.closingDate ?? ""} className={field} />
            <Help k="closingDate">Optional. Shown only; the job opening stays open until you hide it.</Help>
            <Err k="closingDate" />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="role-summary" className="font-bold">One-line summary *</label>
        <textarea {...a("summary")} rows={2} defaultValue={role?.summary} maxLength={LIMITS.summary} className={`${field} py-2`} />
        <Help k="summary">Shown in the list on the Careers page and in search results.</Help>
        <Err k="summary" />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="role-skills" className="font-bold">Skills *</label>
        <textarea {...a("skills")} rows={2} defaultValue={role?.skills} maxLength={LIMITS.skills} className={`${field} py-2`} />
        <Help k="skills">A comma-separated list.</Help>
        <Err k="skills" />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="role-description" className="font-bold">Full description</label>
        <textarea {...a("description")} rows={12} defaultValue={role?.description} maxLength={LIMITS.description} className={`${field} py-2 font-mono text-sm`} />
        <Help k="description">Optional; shown on the job opening&apos;s own page (the summary is used when it is empty). Leave a blank line between paragraphs, and start a line with &quot;- &quot; for a bullet point.</Help>
        <Err k="description" />
      </div>

      <label className="flex min-h-11 items-center gap-3 border-2 border-hairline p-4">
        <input type="checkbox" name="published" defaultChecked={role ? role.published : true} disabled={readOnly} className="size-5" />
        <span><strong>Published</strong>: show this job opening on the Careers page. Untick to keep it here, hidden.</span>
      </label>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t-4 border-accent bg-navy-900 text-on-navy">
        <div className="container-content flex flex-wrap items-center justify-between gap-3 py-4">
          <p className="m-0 text-sm" role="status" aria-live="polite">{pending ? "Saving…" : state?.message ?? "Changes take effect as soon as you save."}</p>
          <div className="flex gap-3">
            <Link href="/admin/?tab=jobs" className="inline-flex min-h-12 items-center border-2 border-on-navy px-5 font-extrabold text-on-navy no-underline">Cancel</Link>
            <button type="submit" disabled={readOnly || pending} className="min-h-12 bg-accent px-5 font-extrabold text-ink disabled:opacity-40">{role ? "Save job opening" : "Add job opening"}</button>
          </div>
        </div>
      </div>
      {readOnly && <Note tone="error">Storage isn&apos;t configured on this deployment (BLOB_READ_WRITE_TOKEN), so job openings can&apos;t be saved.</Note>}
    </form>
  );
}
