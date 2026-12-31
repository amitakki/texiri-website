import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { isLive } from "@/lib/pages";

/** Diagrams are semantic HTML (text stays selectable and translatable) — never raster. */

export type ModuleId = "re-fx" | "ps" | "fico";

/** The three modules Texiri specialises in (founder brief, Dec 2026), with the topics each covers. */
export const sapModules: { id: ModuleId; t: string; chips: string[]; href: string }[] = [
  { id: "re-fx", t: "RE-FX & Lease Accounting", chips: ["RE-FX", "RE Classic", "C4RE", "IFRS 16", "ASC 842"], href: "/sap/re-fx/" },
  { id: "ps", t: "Project Systems", chips: ["WBS", "Networks", "Budgets", "Settlement"], href: "/sap/project-systems/" },
  { id: "fico", t: "Finance (FICO)", chips: ["GL", "CO", "Asset Accounting", "Lease integration"], href: "/sap/fico/" },
];

/** For a module page's RelatedLinks: the other two modules, then migration. */
export const relatedModules = (current: ModuleId) => [
  ...sapModules.filter((m) => m.id !== current).map((m) => ({ label: m.t, href: m.href, note: m.chips.join(" · ") })),
  { label: "SAP data migration", href: "/migration/", note: "Syniti ADM · SAP BODS · 2Klicks" },
];

/**
 * Support page hero panel: the three modules, each linking to its page, with migration built in beneath.
 * `active` marks the module of the page it sits on.
 */
export function ModulePanel({ active, caption = "Three modules, one specialist" }: { active?: ModuleId; caption?: string }) {
  return (
    <figure aria-labelledby="mod-panel-cap" className="hero-glow sap-glow m-0 rounded-card border border-on-navy/18 bg-navy-900 p-[clamp(1.25rem,3vw,2.25rem)] text-on-navy">
      <figcaption id="mod-panel-cap" className="mb-4 text-xs font-semibold uppercase tracking-[0.1em] text-on-navy-muted">{caption}</figcaption>
      <ul className="hero-stagger m-0 flex list-none flex-col gap-2 p-0">
        {sapModules.map((m) => {
          const on = m.id === active;
          const inner = (
            <>
              <span className="min-w-0">
                <strong className="block text-lg leading-snug">{m.t}</strong>
                <span className="mt-2 flex flex-wrap gap-1.5 text-[13px]">
                  {m.chips.map((c) => <span key={c} className={`rounded-chip border px-2.5 py-1 ${on ? "border-navy-900/40" : "border-on-navy/35"}`}>{c}</span>)}
                </span>
              </span>
              <ArrowRight aria-hidden className={`size-5 flex-none ${on ? "text-navy-900" : "text-accent"}`} />
            </>
          );
          const cls = `flex items-center justify-between gap-4 rounded-control border p-4 no-underline ${on ? "border-accent bg-accent text-navy-900 hover:text-navy-900" : "border-on-navy/15 bg-navy-800 text-on-navy hover:text-accent"}`;
          return (
            <li key={m.id}>
              {/* A page that is not ready yet is shown as plain text, not a link. */}
              {isLive(m.href) ? <Link href={m.href} aria-current={on ? "page" : undefined} className={cls}>{inner}</Link> : <div className={cls}>{inner}</div>}
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-control border border-on-navy/60 p-4">
        <strong className="text-[15px]">Migration built in</strong>
        <span className="text-[13px] text-on-navy-muted">Syniti ADM · SAP BODS · 2Klicks</span>
      </div>
    </figure>
  );
}
