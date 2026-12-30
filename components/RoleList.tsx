"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { employmentLabel, formatDate, formatLocations, roleHref, type Role, type Team } from "@/lib/roles/schema";

/** The open roles on /careers/ (published ones, newest first), with a filter for each team that has a role. */
export function RoleList({ headingId, roles, teams }: { headingId: string; roles: Role[]; teams: Team[] }) {
  const [team, setTeam] = useState("all");
  const filters = teams.filter((t) => roles.some((r) => r.teamId === t.id));
  const list = roles.filter((r) => team === "all" || r.teamId === team);
  const name = (id: string) => teams.find((t) => t.id === id)?.name ?? "";

  if (roles.length === 0) {
    return (
      <>
        <h2 id={headingId} className="m-0 text-h2">No open roles right now</h2>
        <p className="mb-0 mt-4 max-w-[56ch] text-lg text-muted">We&apos;re always glad to hear from RE-FX, PS, FICO and data migration specialists. Send us your CV and we&apos;ll get in touch when a role opens that fits.</p>
        <Link href="/careers/apply/" className="mt-6 inline-flex min-h-12 items-center rounded-control gap-2.5 bg-accent px-5 font-extrabold text-ink no-underline hover:bg-accent-600">Send a general application<ArrowRight aria-hidden className="size-4.5" /></Link>
      </>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 id={headingId} className="m-0 text-h2">{list.length} open {list.length === 1 ? "role" : "roles"}</h2>
        {filters.length > 1 && (
          <div role="group" aria-label="Filter roles by team" className="flex flex-wrap gap-2 max-sm:-mx-edge max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-edge max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden max-sm:w-[calc(100%+2*var(--spacing-edge))]">
            {[{ id: "all", name: "All" }, ...filters].map((f) => (
              <button key={f.id} type="button" aria-pressed={team === f.id} onClick={() => setTeam(f.id)}
                className={`min-h-11 rounded-pill border px-4 text-sm font-bold max-sm:flex-none max-sm:whitespace-nowrap max-sm:focus-visible:-outline-offset-4 ${team === f.id ? "border-ink bg-ink text-ground" : "border-ink/50 bg-transparent text-ink hover:bg-ink/5"}`}>{f.name}</button>
            ))}
          </div>
        )}
      </div>
      <ul className="card m-0 mt-8 list-none p-0" aria-live="polite">
        {list.map((r) => (
          <li key={r.id} className="border-b border-hairline last:border-b-0">
            <details className="group px-5 md:px-7">
              <summary className="grid min-h-20 cursor-pointer items-center gap-x-6 gap-y-2 py-4 md:grid-cols-3">
                <span className="text-xl font-extrabold">{r.title}</span>
                <span className="text-[15px] text-muted">{name(r.teamId)} · {formatLocations(r.locations)}</span>
                <span className="flex items-center justify-between gap-3 text-[15px] text-muted">{r.exp}<Plus aria-hidden className="size-5 flex-none transition-transform group-open:rotate-45" /></span>
              </summary>
              <div className="grid gap-6 pb-8 md:grid-cols-2">
                <p className="m-0 max-w-[52ch] text-muted">{r.summary}</p>
                <div className="flex flex-col items-start gap-3">
                  <span className="text-sm"><strong>Skills:</strong> {r.skills}</span>
                  <span className="text-sm">
                    <strong>{employmentLabel(r.employmentType)}</strong>
                    {r.openings ? <> · {r.openings} {r.openings === 1 ? "opening" : "openings"}</> : null}
                    {r.closingDate ? <> · Apply by {formatDate(r.closingDate)}</> : null}
                  </span>
                  <Link href={roleHref(r)} data-track="job_view_click"
                    className="inline-flex min-h-12 items-center rounded-control gap-2.5 bg-accent px-5 font-extrabold text-ink no-underline hover:bg-accent-600">View role and apply<span className="sr-only">: {r.title}</span><ArrowRight aria-hidden className="size-4.5" /></Link>
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
