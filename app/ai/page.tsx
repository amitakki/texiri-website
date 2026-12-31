import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Check, CircleCheck, Cloud, EyeOff, FileSearch, FileText, ListChecks, ScrollText, TriangleAlert, UserCheck, type LucideIcon } from "lucide-react";
import { Button, H2, Kicker, Section, SiteImage } from "@/components/ui";
import { Breadcrumbs, CTABand } from "@/components/sections";
import { images } from "@/lib/images";
import { offer } from "@/lib/offers";

/*
 * AI for SAP (founder brief, Dec 2026). Replaces the generic AI Services page: AI applied to the SAP work Texiri already
 * does, starting with RE-FX. Navy and AI blue still set the vertical apart from the orange SAP pages.
 */

export const metadata: Metadata = {
  title: "AI for SAP RE-FX Lease Data",
  description: "AI agents for SAP RE-FX that keep signed lease documents and RE-FX contracts in sync and flag every mismatch, built by SAP specialists. Book a workshop.",
  alternates: { canonical: "/ai/" },
};

const serviceJsonLd = { "@context": "https://schema.org", "@type": "Service", name: "AI for SAP", serviceType: "AI agents for SAP RE-FX", provider: { "@type": "Organization", name: "Texiri Solutions" }, areaServed: ["US", "EU", "AE", "AU", "SG"] };

const workshop = offer("ai-workshop");
const expert = { label: "Talk to an AI expert", href: "/contact/?type=ai" };

const AiKicker = ({ children, light }: { children: ReactNode; light?: boolean }) => <Kicker vertical="ai" onNavy={!light}>{children}</Kicker>;
const Label = ({ children, className = "" }: { children: ReactNode; className?: string }) => <span className={`block text-xs font-semibold uppercase tracking-[0.08em] ${className}`}>{children}</span>;

// ── Hero visual: one contract checked against its lease. Illustrative, no client data. ─────────────────
const checks: { field: string; lease: string; refx: string; source: string; ok: boolean }[] = [
  { field: "Lease end date", lease: "31 Mar 2031", refx: "31 Mar 2030", source: "Amendment 2, clause 3.1", ok: false },
  { field: "Rent indexation", lease: "3% a year", refx: "3% a year", source: "Clause 6.2", ok: true },
  { field: "Notice period", lease: "6 months", refx: "3 months", source: "Side letter, clause 2", ok: false },
  { field: "Landlord (partner role)", lease: "Main landlord", refx: "Main landlord", source: "Clause 1.1", ok: true },
];

function LeaseSyncTrace() {
  return (
    <figure aria-labelledby="sync-cap" className="hero-enter-late m-0 rounded-card border border-ai/50 bg-navy-800/85 shadow-[0_0_90px_-30px_var(--color-ai)]">
      <figcaption className="flex flex-wrap items-center justify-between gap-3 border-b border-ai/25 px-5 py-4">
        <span id="sync-cap"><Label className="text-on-navy-muted">Lease document vs RE-FX</Label><strong className="text-lg">One contract, checked</strong></span>
        <span className="rounded-chip border border-on-navy/40 px-2.5 py-1 text-xs font-bold text-on-navy-muted">Illustrative</span>
      </figcaption>
      <ul className="m-0 list-none px-5 py-2">
        {checks.map((c) => (
          <li key={c.field} className="grid grid-cols-[22px_1fr] gap-3 border-b border-on-navy/15 py-3 last:border-b-0">
            {c.ok ? <CircleCheck aria-hidden className="mt-0.5 size-5 text-ai" /> : <TriangleAlert aria-hidden className="mt-0.5 size-5 text-accent" />}
            <div className="min-w-0 text-[15px]">
              <strong className="block">{c.field}<span className="sr-only">: {c.ok ? "matches" : "mismatch"}</span></strong>
              <span className="mt-1 grid grid-cols-2 gap-3 text-on-navy-muted">
                <span><span className="block text-xs font-semibold uppercase tracking-[0.08em]">Lease</span>{c.lease}</span>
                <span><span className="block text-xs font-semibold uppercase tracking-[0.08em]">RE-FX</span><span className={c.ok ? "" : "font-bold text-accent"}>{c.refx}</span></span>
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-[13px] text-on-navy-muted"><FileSearch aria-hidden className="size-3.5" />{c.source}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className="mx-5 mb-5 flex items-center gap-3 rounded-control bg-ai px-4 py-3 font-extrabold text-navy-900"><FileText aria-hidden className="size-5" />2 mismatches flagged, corrections ready for 2Klicks</div>
    </figure>
  );
}

// ── Use cases (content decision D8: both Available) ──────────────────────────────────────────────────
const useCases = [
  {
    image: images.aiLeaseSync,
    name: "Lease-to-RE-FX synchronisation", module: "RE-FX", status: "Available",
    problem: "Lease agreements run to hundreds of pages, and over the years what is in RE-FX drifts away from what was signed.",
    does: "Reads lease documents and amendments, compares terms, payments, partners and options with RE-FX, flags mismatches and prepares corrections.",
    kpi: "Contracts verified per day; mismatches found and fixed",
  },
  {
    image: images.aiSupport,
    name: "SAP support assistant", module: "RE-FX", status: "Available",
    problem: "RE-FX users' questions wait for a consultant to answer them.",
    does: "Answers user questions from your own process docs and past tickets.",
    kpi: "Tickets resolved without a consultant",
  },
];

// ── How we engage (two options) ──────────────────────────────────────────────────────────────────────
const routes = [
  { when: "1 day", t: "AI-for-SAP workshop", d: "We review your RE-FX, PS and FICO processes and data.", get: ["A ranked list of AI use cases", "The data each one needs", "A proposed pilot"], cta: workshop, track: "ai_workshop_click" },
  { when: "4–6 weeks", t: "Pilot", d: "One use case on your data.", get: ["A working pilot on your SAP data", "A baseline KPI agreed before we build"], cta: expert, track: "ai_pilot_click" },
];

// ── Governance ───────────────────────────────────────────────────────────────────────────────────────
const governance: [LucideIcon, string][] = [
  [Cloud, "Runs in your tenancy or a dedicated environment"],
  [EyeOff, "No training on your data"],
  [ScrollText, "Every answer logged and traceable"],
  [UserCheck, "A person approves anything posted to SAP"],
];

export default function AiForSapPage() {
  return (
    <>
      <section aria-labelledby="hero-h" className="surface-dark hero-glow glow-drift bg-navy-900 text-on-navy">
        <Breadcrumbs tone="navy" items={[{ label: "Home", href: "/" }, { label: "AI for SAP", href: "/ai/" }]} />
        <div className="container-content grid items-center gap-[clamp(2.5rem,5vw,5rem)] pb-[clamp(3rem,6vw,5rem)] pt-[clamp(2.5rem,6vw,5rem)] lg:grid-cols-[1.05fr_1fr]">
          <div className="hero-enter">
            <span className="mb-6 inline-flex items-center gap-2 text-kicker font-semibold uppercase tracking-[0.1em] text-ai"><span aria-hidden className="ai-pulse size-2.5 bg-ai" />AI for SAP</span>
            <h1 id="hero-h" className="m-0 -ml-[0.04em] max-w-[16ch] text-display text-on-navy">AI that understands leases, projects and ledgers.</h1>
            <p className="mb-0 mt-6 max-w-[54ch] text-lead text-on-navy-muted">We build AI agents and assistants for the SAP work we know best, starting with RE-FX: keeping lease documents and RE-FX in sync, and answering RE-FX users&apos; questions. Built on your SAP data, reviewed by our consultants.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={workshop.href} variant="ai" arrow data-track="ai_workshop_click">{workshop.label}</Button>
              <Button href={expert.href} variant="outline-on-navy" data-track="cta_click" data-vertical="ai">{expert.label}</Button>
            </div>
          </div>
          <LeaseSyncTrace />
        </div>
      </section>

      <Section labelledBy="why-h">
        <div className="grid gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-end">
          <div><AiKicker light>AI for SAP</AiKicker><H2 id="why-h" className="max-w-[18ch]">Why us, not a general AI firm</H2></div>
          <p className="m-0 max-w-[60ch] text-lead text-muted">General AI firms know models. We know what a RE-FX condition, a WBS settlement rule and an IFRS 16 valuation should look like, so our agents are checked against real SAP rules, not just a prompt.</p>
        </div>
      </Section>

      <Section labelledBy="uc-h" tone="navy">
        <AiKicker>Starting with RE-FX</AiKicker>
        <H2 id="uc-h" className="text-on-navy">Use cases</H2>
        <ul className="m-0 mt-[clamp(2.5rem,5vw,3.5rem)] grid list-none gap-4 p-0 lg:grid-cols-2">
          {useCases.map((u) => (
            <li key={u.name} className="flex flex-col card-navy p-[clamp(1.25rem,3vw,2rem)]">
              <SiteImage {...u.image} className="mb-5 w-full sm:w-3/4" />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Label className="text-ai">{u.module}</Label>
                <span className="inline-flex items-center gap-1.5 rounded-chip bg-ai px-2.5 py-1 text-xs font-extrabold text-navy-900"><Check aria-hidden className="size-3.5" />{u.status}</span>
              </div>
              <h3 className="m-0 mt-3 text-[clamp(1.375rem,2.4vw,1.75rem)] text-on-navy">{u.name}</h3>
              <p className="m-0 mt-3 text-[15px] text-on-navy-muted">{u.problem}</p>
              <dl className="m-0 mt-5 grid grid-cols-[110px_1fr] gap-x-3 gap-y-3 border-t border-on-navy/20 pt-5 text-[15px]">
                <dt className="pt-0.5 text-xs font-semibold uppercase tracking-[0.08em] text-on-navy-muted">What the AI does</dt><dd className="m-0">{u.does}</dd>
                <dt className="pt-0.5 text-xs font-semibold uppercase tracking-[0.08em] text-ai">KPI</dt><dd className="m-0 font-bold">{u.kpi}</dd>
              </dl>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="engagement" labelledBy="eng-h" className="scroll-mt-18">
        <AiKicker light>Workshop, then pilot</AiKicker>
        <H2 id="eng-h">How we engage</H2>
        {/* One split panel, not two cards, as on the previous AI page. */}
        <div className="relative mt-[clamp(2.5rem,5vw,3.5rem)] card-white grid lg:grid-cols-2">
          <span aria-hidden className="absolute left-1/2 top-1/2 z-10 hidden size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-hairline bg-ground shadow-card font-extrabold lg:grid">then</span>
          {routes.map((r, i) => (
            <article key={r.t} aria-labelledby={`${r.track}-h`} className={`flex flex-col p-[clamp(1.5rem,3.5vw,2.75rem)] ${i ? "border-t border-hairline lg:border-l lg:border-t-0" : ""}`}>
              <Label className="text-ai-ink">{r.when}</Label>
              <h3 id={`${r.track}-h`} className="m-0 mt-3 text-[clamp(1.5rem,2.6vw,2rem)]">{r.t}</h3>
              <p className="m-0 mt-2 max-w-[44ch] text-muted">{r.d}</p>
              <Label className="mt-6 text-muted">You leave with</Label>
              <ul className="m-0 mt-2 flex list-none flex-col p-0">
                {r.get.map((g) => <li key={g} className="grid grid-cols-[24px_1fr] gap-2 border-t border-rule py-2.5 font-semibold"><ListChecks aria-hidden className="mt-0.5 size-5 text-ai-ink" />{g}</li>)}
              </ul>
              <div className="mt-auto pt-7"><Button href={r.cta.href} variant={i ? "secondary" : "navy"} arrow data-track={r.track}>{r.cta.label}</Button></div>
            </article>
          ))}
        </div>
      </Section>

      <Section id="governance" labelledBy="gov-h" tone="surface" className="scroll-mt-18 border-b border-hairline">
        <div className="grid gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div>
            <AiKicker light>Your data, your control</AiKicker>
            <H2 id="gov-h" className="max-w-[16ch]">Governance</H2>
            <p className="m-0 mt-6 max-w-[46ch] text-lead text-muted">An agent that reads your leases and prepares changes to SAP needs limits you can check. These four apply to the AI we build.</p>
            <p className="m-0 mt-4 max-w-[52ch] text-muted">In lease synchronisation, the agent reads the documents, compares them with RE-FX, flags mismatches and prepares the corrections. A person approves them before anything is posted, and the log shows how each answer was reached.</p>
          </div>
          <div>
          <ul className="m-0 grid list-none gap-x-6 p-0 sm:grid-cols-2">
            {governance.map(([Icon, t]) => (
              <li key={t} className="grid grid-cols-[28px_1fr] gap-3 border-t border-rule py-5 text-[17px] font-bold"><Icon aria-hidden className="mt-0.5 size-5.5 text-ai-ink" />{t}</li>
            ))}
          </ul>
          <SiteImage {...images.aiGovernance} ratio="aspect-[2/1]" className="mt-4" />
          </div>
        </div>
      </Section>

      <CTABand vertical="ai" title="Start with one day on your RE-FX, PS and FICO processes." note="An AI lead reads every enquiry and replies personally." primary={workshop} secondary={expert} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
    </>
  );
}
