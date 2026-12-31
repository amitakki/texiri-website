"use client";

import { useState } from "react";
import type { SiteImageData } from "@/lib/images";
import { CaseStudyCard } from "./sections";

export type CaseCardData = { slug: string; href: string; tagLine: string; title: string; metric: string; metricLabel: string; summary: string; photo?: SiteImageData; modules: string[] };

/** Module filter chips over the case-study cards (founder brief, Dec 2026). Same pattern as the careers role filter: one row that scrolls sideways on phones. */
export function CaseFilter({ cases, modules }: { cases: CaseCardData[]; modules: readonly string[] }) {
  const [active, setActive] = useState<string>("All");
  const list = cases.filter((c) => active === "All" || c.modules.includes(active));
  return (
    <>
      <div role="group" aria-label="Filter case studies by module" className="flex flex-wrap gap-2 max-sm:-mx-edge max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-edge max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden">
        {["All", ...modules].map((m) => (
          <button key={m} type="button" aria-pressed={active === m} onClick={() => setActive(m)}
            className={`min-h-11 rounded-pill border px-4 text-sm font-bold max-sm:flex-none max-sm:whitespace-nowrap max-sm:focus-visible:-outline-offset-4 ${active === m ? "border-ink bg-ink text-ground" : "border-ink/50 bg-transparent text-ink hover:bg-ink/5"}`}>{m}</button>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">{list.length} case {list.length === 1 ? "study" : "studies"} shown</p>
      <ul className="m-0 mt-[clamp(2rem,4vw,3rem)] grid list-none gap-6 p-0 lg:grid-cols-2">
        {list.map((c) => (
          <li key={c.slug} className="grid">
            <CaseStudyCard sector={c.tagLine} title={c.title} metric={c.metric} metricLabel={c.metricLabel} href={c.href} summary={c.summary} photo={c.photo} />
          </li>
        ))}
      </ul>
    </>
  );
}
