"use client";

import { ExternalLink, Eye, EyeOff, Pencil, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { IconButton, iconControl, Tip } from "./IconButton";
import { roleAction, teamAction, type RolesState } from "@/app/admin/actions";
import { allRolesNewestFirst, teamName } from "@/lib/roles/ops";
import { employmentLabel, formatDate, formatLocations, roleHref, type RolesDoc } from "@/lib/roles/schema";

const DONE: Record<string, string> = {
  added: "Job opening added. The Careers page shows it within a few seconds.",
  saved: "Job opening saved. The Careers page shows the change within a few seconds.",
  shown: "Job opening published. It is on the Careers page now.",
  hidden: "Job opening hidden. It is no longer on the Careers page, and its page redirects to Careers.",
  deleted: "Job opening deleted.",
  "team-add": "Team added.",
  "team-rename": "Team renamed.",
  "team-delete": "Team deleted.",
};

const btn = "min-h-11 border-2 border-ink px-3 text-sm font-extrabold disabled:opacity-40";
const confirmDelete = (what: string) => (e: React.FormEvent<HTMLFormElement>) => {
  if (!window.confirm(`Delete ${what}? This can't be undone.`)) e.preventDefault();
};

/** The job openings tab: every role (hidden ones too), newest first, with show/hide/delete, and the teams below. */
export function RolesAdmin({ doc, done, readOnly }: { doc: RolesDoc; done?: string; readOnly: boolean }) {
  const [roleState, roleFormAction, rolePending] = useActionState<RolesState, FormData>(roleAction, null);
  const [teamState, teamFormAction, teamPending] = useActionState<RolesState, FormData>(teamAction, null);
  const roles = allRolesNewestFirst(doc);
  const published = roles.filter((r) => r.published).length;
  const doneText = done && !roleState && !teamState ? DONE[done] : undefined;
  // One small form per action, each saying what it does: works the same before the page has hydrated.
  const hidden = (intent: string, id?: string) => (
    <>
      <input type="hidden" name="version" value={doc.version} />
      <input type="hidden" name="intent" value={intent} />
      {id && <input type="hidden" name="id" value={id} />}
    </>
  );

  return (
    <div className="flex flex-col gap-[clamp(2.5rem,5vw,4rem)]">
      <section aria-labelledby="roles-list-h" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 id="roles-list-h" className="m-0 text-[clamp(1.25rem,2vw,1.5rem)]">All job openings</h3>
            <p className="mb-0 mt-1 text-sm text-muted">{roles.length} in total, {published} published on the Careers page.</p>
          </div>
          {readOnly ? null : <Link href="/admin/?tab=jobs&edit=new" className="inline-flex min-h-12 items-center bg-accent px-5 font-extrabold text-ink no-underline">Add job opening</Link>}
        </div>
        <div role="status" aria-live="polite">
          {doneText && <Note>{doneText}</Note>}
          {roleState?.message && <Note tone="error">{roleState.message}</Note>}
        </div>
        {roles.length === 0 ? (
          <p className="m-0 border-2 border-dashed border-rule p-6 text-muted">No job openings yet. The Careers page says there are no open roles right now and points to the general application.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b-2 border-ink text-sm">
                  <th scope="col" className="py-3 pr-4">Job opening</th>
                  <th scope="col" className="py-3 pr-4">Team</th>
                  <th scope="col" className="py-3 pr-4">Status</th>
                  <th scope="col" className="py-3 pr-4">Posted</th>
                  <th scope="col" className="py-3 pr-4">Closing</th>
                  <th scope="col" className="py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {roles.map((r) => (
                  <tr key={r.id} className="border-b border-rule align-top">
                    <th scope="row" className="py-3 pr-4 font-normal">
                      <span className="block font-extrabold">{r.title}</span>
                      <span className="block text-sm text-muted">{employmentLabel(r.employmentType)} · {formatLocations(r.locations)}</span>
                    </th>
                    <td className="py-3 pr-4">{teamName(doc, r.teamId)}</td>
                    <td className="py-3 pr-4">
                      <span className={`px-2 py-0.5 text-xs font-bold uppercase tracking-[0.04em] ${r.published ? "bg-accent text-ink" : "border border-dashed border-rule text-muted"}`}>{r.published ? "Published" : "Hidden"}</span>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">{formatDate(r.postedAt)}</td>
                    <td className="py-3 pr-4 whitespace-nowrap">{r.closingDate ? formatDate(r.closingDate) : "—"}</td>
                    <td className="py-3">
                      <div className="flex justify-end gap-1.5">
                        {r.published && (
                          <Link href={roleHref(r)} target="_blank" className={iconControl()} aria-label={`View ${r.title} on the site (opens in a new tab)`}>
                            <ExternalLink className="size-[18px]" aria-hidden="true" strokeWidth={2.25} /><Tip>View on site</Tip>
                          </Link>
                        )}
                        <Link href={`/admin/?tab=jobs&edit=${encodeURIComponent(r.id)}`} aria-label={`Edit ${r.title}`} className={`${iconControl()} ${readOnly ? "pointer-events-none opacity-40" : ""}`}>
                          <Pencil className="size-[18px]" aria-hidden="true" strokeWidth={2.25} /><Tip>Edit</Tip>
                        </Link>
                        <form action={roleFormAction}>
                          {hidden(r.published ? "hide" : "show", r.id)}
                          <IconButton type="submit" disabled={readOnly || rolePending} icon={r.published ? EyeOff : Eye}
                            tip={r.published ? "Hide from Careers" : "Publish on Careers"} label={`${r.published ? "Hide" : "Publish"} ${r.title}`} />
                        </form>
                        <form action={roleFormAction} onSubmit={confirmDelete(`the job opening "${r.title}"`)}>
                          {hidden("delete", r.id)}
                          <IconButton type="submit" disabled={readOnly || rolePending} icon={Trash2} tip="Delete" label={`Delete ${r.title}`} danger />
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="teams-h" className="flex flex-col gap-4 border-t-2 border-ink pt-6">
        <div>
          <h3 id="teams-h" className="m-0 text-[clamp(1.25rem,2vw,1.5rem)]">Teams</h3>
          <p className="mb-0 mt-1 max-w-[64ch] text-sm text-muted">The Careers page has a filter button for each team that has a published role. A team that a job opening still uses can&apos;t be deleted: move its openings to another team first.</p>
        </div>
        <div role="status" aria-live="polite">{teamState?.message && <Note tone="error">{teamState.message}</Note>}</div>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {doc.teams.map((t) => {
            const count = doc.roles.filter((r) => r.teamId === t.id).length;
            return (
              <li key={t.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <form action={teamFormAction} className="flex flex-wrap items-center gap-2">
                    {hidden("rename", t.id)}
                    <label className="sr-only" htmlFor={`team-${t.id}`}>Name of the {t.name} team</label>
                    <input id={`team-${t.id}`} name="name" defaultValue={t.name} maxLength={40} disabled={readOnly} className="min-h-11 w-64 border-2 border-rule bg-ground px-3" />
                    <span className="min-w-20 text-sm text-muted">{count} {count === 1 ? "opening" : "openings"}</span>
                    <IconButton type="submit" disabled={readOnly || teamPending} icon={Save} tip="Save new name" label={`Rename ${t.name}`} />
                  </form>
                  <form action={teamFormAction} onSubmit={confirmDelete(`the team "${t.name}"`)}>
                    {hidden("delete", t.id)}
                    <IconButton type="submit" disabled={readOnly || teamPending} icon={Trash2} tip="Delete team" label={`Delete team ${t.name}`} danger />
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
        <form action={teamFormAction} className="flex flex-wrap items-center gap-2">
          {hidden("add")}
          <label htmlFor="team-new" className="sr-only">New team name</label>
          <input id="team-new" name="name" placeholder="New team name" maxLength={40} disabled={readOnly} className="min-h-11 w-64 border-2 border-rule bg-ground px-3" />
          <button type="submit" disabled={readOnly || teamPending} className={btn}>Add team</button>
        </form>
      </section>
    </div>
  );
}

export function Note({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "error" }) {
  return <p className={`m-0 border-l-4 px-4 py-3 ${tone === "error" ? "border-accent-700 bg-accent-100" : "border-navy-900 bg-surface"}`}>{children}</p>;
}
