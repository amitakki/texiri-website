import type { CSSProperties } from "react";
import { ArrowUpRight, CalendarClock, CircleCheck, TriangleAlert } from "lucide-react";
import { heroServices, type HeroPanelData } from "@/lib/hero-services";

/*
 * The SAP-style panel on each home hero card and in the heroes of the matching service pages. Built from HTML, not images, like the one in the AI for SAP hero. Every record
 * is invented, and the panel says so ("Illustrative").
 */

const label = "text-xs font-semibold uppercase tracking-[0.08em] text-on-navy-muted";
/** Rows arrive one after another while an ancestor has `panel-live` (globals.css). */
const nth = (i: number) => ({ "--i": i }) as CSSProperties;
const row = "panel-row border-b border-on-navy/12 last:border-b-0";
const statusStyle = {
  ok: { icon: CircleCheck, className: "text-ai" },
  due: { icon: CalendarClock, className: "text-accent" },
  warn: { icon: TriangleAlert, className: "text-accent" },
} as const;

function Status({ tone, children }: { tone: keyof typeof statusStyle; children: string }) {
  const { icon: Icon, className } = statusStyle[tone];
  return <span className={`inline-flex items-center gap-1.5 text-sm font-bold ${className}`}><Icon aria-hidden className="size-4 flex-none" />{children}</span>;
}

function Body({ panel }: { panel: HeroPanelData }) {
  switch (panel.kind) {
    case "contract":
      return (
        <ul className="m-0 list-none p-0">
          {panel.rows.map((r, i) => (
            <li key={r.field} style={nth(i)} className={`${row} flex items-center justify-between gap-4 py-3`}>
              <span className="min-w-0"><span className={`block ${label}`}>{r.field}</span><span className="mt-0.5 block text-[15px] font-semibold">{r.value}</span></span>
              <Status tone={r.tone}>{r.status}</Status>
            </li>
          ))}
        </ul>
      );
    case "wbs":
      return (
        <ul className="m-0 list-none p-0">
          {panel.rows.map((r, i) => (
            <li key={r.code} style={nth(i)} className={`${row} py-3 ${r.child ? "pl-5" : ""}`}>
              <span className="flex items-baseline justify-between gap-4 text-[15px]">
                <span className="min-w-0 font-semibold"><span className="mr-2 text-[13px] font-normal text-on-navy-muted">{r.code}</span>{r.name}</span>
                <span className="flex-none text-[13px] text-on-navy-muted">€{r.actual}k of €{r.budget}k</span>
              </span>
              <span aria-hidden className="mt-2 block h-1.5 overflow-hidden rounded-full bg-on-navy/12"><span className={`panel-bar block h-full rounded-full ${r.child ? "bg-ai" : "bg-accent"}`} style={{ ...nth(i), width: `${(r.actual / r.budget) * 100}%` }} /></span>
            </li>
          ))}
        </ul>
      );
    case "ledger":
    case "load":
      return (
        <table className="w-full border-collapse text-[15px]">
          <thead><tr className={row}>{panel.columns.map((c, i) => <th key={c} scope="col" className={`py-2.5 ${label} ${i === 0 ? "text-left" : "text-right"}`}>{c}</th>)}</tr></thead>
          <tbody>
            {panel.kind === "ledger"
              ? panel.rows.map((r, i) => (
                  <tr key={r.account} style={nth(i)} className={row}>
                    <th scope="row" className="py-2.5 text-left font-semibold">{r.account}<span className="ml-2 whitespace-nowrap text-[13px] font-normal text-on-navy-muted">{r.source}</span></th>
                    <td className="py-2.5 text-right tabular-nums">{r.debit}</td><td className="py-2.5 text-right tabular-nums">{r.credit}</td>
                  </tr>
                ))
              : panel.rows.map((r, i) => (
                  <tr key={r.object} style={nth(i)} className={row}>
                    <th scope="row" className="py-3 text-left font-semibold">{r.object}</th>
                    <td className="py-3 text-right tabular-nums text-on-navy-muted">{r.loaded} / {r.source}</td>
                    <td className="py-3 text-right"><Status tone={r.tone}>{r.status}</Status></td>
                  </tr>
                ))}
          </tbody>
          {panel.kind === "ledger" && <tfoot><tr className="border-t-2 border-on-navy/30 font-extrabold"><th scope="row" className="py-2.5 text-left">Total</th><td className="py-2.5 text-right tabular-nums">{panel.total}</td><td className="py-2.5 text-right tabular-nums">{panel.total}</td></tr></tfoot>}
        </table>
      );
  }
}

export function HeroPanel({ id, panel }: { id: string; panel: HeroPanelData }) {
  const cap = `hero-panel-${id}`;
  return (
    <figure aria-labelledby={cap} className="m-0 rounded-card border border-on-navy/18 bg-navy-800/85 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.7)]">
      <figcaption className="flex items-center justify-between gap-4 border-b border-on-navy/15 px-5 py-4">
        <span id={cap}><span className={`block ${label}`}>{panel.caption}</span><strong className="text-lg">{panel.title}</strong></span>
        <span className="rounded-chip border border-on-navy/40 px-2.5 py-1 text-xs font-bold text-on-navy-muted">Illustrative</span>
      </figcaption>
      <div className="px-5 py-1.5"><Body panel={panel} /></div>
      <p className="mx-5 mb-5 mt-2 flex items-center gap-2.5 rounded-control bg-accent px-4 py-2.5 text-[15px] font-extrabold text-navy-900"><ArrowUpRight aria-hidden className="size-4.5 flex-none" />{panel.result}</p>
    </figure>
  );
}

/** A service page's own panel: the same one as on its home hero card. */
export function ServicePanel({ service }: { service: (typeof heroServices)[number]["id"] }) {
  const s = heroServices.find((h) => h.id === service);
  return s ? <div className="panel-live"><HeroPanel id={s.id} panel={s.panel} /></div> : null;
}
