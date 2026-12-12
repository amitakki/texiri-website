import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, DatabaseZap, FileSearch, Landmark, Building2, Network, ScanSearch, Scale, type LucideIcon } from "lucide-react";
import { Button, H2, Kicker, Section, SiteImage } from "@/components/ui";
import { CaseStudyCard, CredibilityStrip, CTABand, TestimonialCard } from "@/components/sections";
import { ModulePanel } from "@/components/diagrams";
import { KlicksFlow, Track } from "@/components/visuals";
import { caseBySlug, caseHref, caseTagLine } from "@/lib/case-studies";
import { testimonials } from "@/lib/company";
import { articles, INSIGHT_CATEGORIES } from "@/lib/insights";
import { offer } from "@/lib/offers";
import { isLive } from "@/lib/pages";
import { DEMO_HREF } from "@/lib/site";

// Founder brief (Dec 2026): within five seconds, a RE-FX, PS or FICO owner knows Texiri is the specialist for their
// module and their migration.
export const metadata: Metadata = {
  title: { absolute: "SAP RE-FX, PS & FICO Specialists and SAP Data Migration | Texiri" },
  description: "Texiri Solutions is the SAP specialist for RE-FX and lease accounting, Project Systems and Finance (FICO), with an SAP data migration practice built on Syniti ADM / ADMM, SAP BODS and our own 2Klicks tool.",
  alternates: { canonical: "/" },
};

const assessment = offer("migration-assessment");

const modules: { t: string; d: string; href: string; link: string; icon: LucideIcon }[] = [
  { t: "RE-FX & Lease Accounting", d: "Portfolios, lessee and lessor contracts, IFRS 16 and ASC 842, on ECC, S/4HANA or C4RE. Specialists in RE Classic to RE-FX migration.", href: "/sap/re-fx/", link: "Explore RE-FX", icon: Building2 },
  { t: "Project Systems", d: "Capital projects, WBS and networks, budgets, costs and settlement to assets.", href: "/sap/project-systems/", link: "Explore PS", icon: Network },
  { t: "Finance (FICO)", d: "General ledger, controlling, asset accounting and the integration RE-FX and PS depend on.", href: "/sap/fico/", link: "Explore FICO", icon: Landmark },
];

const migrationSteps = [
  { label: "Assess", icon: ClipboardCheck, note: "Data audit and object scope." },
  { label: "Move", icon: DatabaseZap, note: "Syniti or BODS, accelerated by 2Klicks." },
  { label: "Reconcile", icon: Scale, note: "Signed reconciliation every mock cycle." },
];

const aiTiles: { t: string; d: string; icon: LucideIcon }[] = [
  { t: "Lease documents in sync with RE-FX", d: "Compare lease documents with RE-FX on terms, payments and partners, and flag every mismatch, with no manual checking.", icon: FileSearch },
  { t: "Migration validation", d: "Catch mapping and data errors before mock loads.", icon: ScanSearch },
];

const cases = ["retail-usa", "utility-australia", "telecom-refx-2klicks"].map((s) => caseBySlug(s)!);
const insights = articles.filter((a) => isLive(a.href) && (INSIGHT_CATEGORIES as readonly string[]).includes(a.category)).slice(0, 3);

export default function HomePage() {
  return (
    <>
      <section aria-labelledby="hero-h" className="py-[clamp(3rem,7vw,6.5rem)]">
        <div className="container-content grid items-center gap-[clamp(2.5rem,5vw,5rem)] lg:grid-cols-[1.3fr_1fr]">
          <div className="hero-enter">
            <Kicker>SAP RE-FX · Project Systems · FICO</Kicker>
            <h1 id="hero-h" className="m-0 -ml-[0.04em] max-w-[16ch] text-display">The SAP RE-FX, PS and FICO specialists.</h1>
            <p className="mt-6 max-w-[54ch] text-lead text-muted">We implement, migrate and support the three modules where SAP data is hardest to get right: real estate and leases, capital projects, and finance. Our own tools move that data in days, not months.</p>
            {/* "Talk to an SAP expert" stays the primary button (content decision D20). */}
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/contact/" arrow data-track="cta_click" data-vertical="sap">Talk to an SAP expert</Button>
              <Button href={assessment.href} variant="secondary" data-track="cta_click">{assessment.label}</Button>
            </div>
          </div>
          <div className="hero-enter-late"><ModulePanel caption="Our SAP expertise" /></div>
        </div>
      </section>

      <CredibilityStrip />

      <Section labelledBy="mod-h">
        <Kicker>SAP expertise</Kicker>
        <H2 id="mod-h" className="max-w-[18ch]">Three modules. Deep, not wide.</H2>
        <p className="mt-6 max-w-[60ch] text-lg text-muted">Most SAP partners cover everything. We go deep on the three modules where business rules, contracts and money meet, and where migrations most often slip.</p>
        <div className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-4 md:grid-cols-3">
          {modules.map((m, i) => (
            <Link key={m.href} href={m.href} className={`lift flex flex-col gap-3 border-t-4 bg-surface p-6 no-underline hover:bg-surface-strong hover:text-ink ${i === 0 ? "border-accent" : "border-ink"}`}>
              <span className="flex items-center justify-between"><span className="text-sm font-extrabold text-accent-700">{String(i + 1).padStart(2, "0")}</span><m.icon aria-hidden className="size-6 text-accent-700" /></span>
              <h3 className="m-0 text-[22px]">{m.t}</h3>
              <p className="m-0 flex-1 text-[15px] text-muted">{m.d}</p>
              <span className="text-[15px] font-extrabold">{m.link} →</span>
            </Link>
          ))}
        </div>
        <p className="mb-0 mt-6 text-[15px] text-muted">We also support the modules these connect to, such as PM and MM, when your programme needs it.</p>
      </Section>

      <Section labelledBy="mig-h" tone="navy">
        <div className="grid items-end gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-6 lg:grid-cols-2">
          <div>
            <Kicker onNavy>Migration</Kicker>
            <H2 id="mig-h" className="max-w-[18ch] text-on-navy">ECC support ends in 2027. Your data has to move first.</H2>
          </div>
          <div>
            <p className="m-0 max-w-[52ch] text-lg text-on-navy-muted">Data is the most common reason S/4HANA programmes slip. Our migration team works in Syniti ADM / ADMM and SAP BusinessObjects Data Services every day, across every module: business partners, materials, finance, procurement, assets, projects and leases.</p>
            <span className="mt-5 inline-block border border-on-navy/40 px-3 py-1.5 text-[13px] font-bold">SAP ECC 6.0 mainstream maintenance ends 31 December 2027.</span>
          </div>
        </div>
        <div className="mt-[clamp(2.5rem,5vw,4rem)]"><Track label="Our migration approach: assess, move, reconcile" onNavy numbered items={migrationSteps} /></div>
        <Link href="/migration/" className="mt-8 inline-flex min-h-11 items-center gap-2 font-extrabold text-accent no-underline hover:text-on-navy">Explore our migration approach<ArrowRight aria-hidden className="size-4.5" /></Link>
      </Section>

      <Section labelledBy="ip-h">
        <div className="grid items-end gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-6 lg:grid-cols-2">
          <div>
            <Kicker>Our own IP</Kicker>
            <H2 id="ip-h" className="max-w-[16ch]">Built by us, for these modules.</H2>
          </div>
          <div>
            <h3 className="m-0 text-2xl">2Klicks</h3>
            <p className="mb-0 mt-3 max-w-[52ch] text-lg text-muted">Create, update and migrate RE-FX, PS and FI/CO data from Excel templates. Runs inside ECC and S/4HANA. No programs to develop. Up to 10× faster, up to 75% lower cost.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={DEMO_HREF} arrow data-track="2klicks_demo_click">Request a demo</Button>
              <Button href="/2klicks/" variant="secondary">See 2Klicks in action</Button>
            </div>
          </div>
        </div>
        <div className="mt-[clamp(2.5rem,5vw,4rem)]"><KlicksFlow /></div>
      </Section>

      <Section labelledBy="ai-h" tone="surface" ruled>
        <div className="grid gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <div>
            <Kicker vertical="ai">AI for SAP</Kicker>
            <H2 id="ai-h" className="max-w-[16ch]">AI where it earns its place in SAP.</H2>
            <p className="mt-6 max-w-[44ch] text-lg text-muted">We don&apos;t sell general AI. We apply it to the work our clients already pay us for.</p>
            <Link href="/ai/" data-track="cta_click" data-vertical="ai" className="mt-4 inline-flex min-h-11 items-center gap-2 font-extrabold no-underline">See AI for SAP<ArrowRight aria-hidden className="size-4.5" /></Link>
          </div>
          <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
            {aiTiles.map((t) => (
              <li key={t.t} className="surface-dark ai-grid flex flex-col gap-3 border-t-4 border-ai bg-navy-900 p-6 text-on-navy">
                <t.icon aria-hidden className="size-7 text-ai" />
                <h3 className="m-0 text-xl text-on-navy">{t.t}</h3>
                <p className="m-0 text-[15px] text-on-navy-muted">{t.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="outcomes" labelledBy="outcomes-h">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><Kicker>Case studies</Kicker><H2 id="outcomes-h">RE-FX, PS and FICO, delivered</H2></div>
          <Link href="/case-studies/" className="flex min-h-11 items-center gap-2 font-extrabold no-underline">All case studies<ArrowRight aria-hidden className="size-4.5" /></Link>
        </div>
        <div className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-6 lg:grid-cols-3">
          {cases.map((c) => <CaseStudyCard key={c.slug} sector={caseTagLine(c)} title={c.cardTitle} metric={c.metric} metricLabel={c.metricLabel} href={caseHref(c)} />)}
        </div>
        <div className="mt-[clamp(2.5rem,5vw,4rem)] max-w-3xl"><TestimonialCard {...testimonials.retail} /></div>
      </Section>

      {insights.length > 0 && (
        <Section id="insights" labelledBy="ins-h" tone="surface">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div><Kicker>Insights</Kicker><H2 id="ins-h">Latest thinking</H2></div>
            {isLive("/insights/") && <Link href="/insights/" className="flex min-h-11 items-center gap-2 font-extrabold no-underline">All insights<ArrowRight aria-hidden className="size-4.5" /></Link>}
          </div>
          <div className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-6 md:grid-cols-3">
            {insights.map((a) => (
              <Link key={a.href} href={a.href} className="flex flex-col gap-3 no-underline">
                <SiteImage {...a.image} alt="" sizes="(min-width: 768px) 33vw, 100vw" />
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-accent-700">{a.category}</span>
                <h3 className="m-0 text-xl leading-tight">{a.title}</h3>
              </Link>
            ))}
          </div>
        </Section>
      )}

      <CTABand
        title="Moving your SAP data to S/4HANA?"
        note="Get a free migration assessment with our Senior Migration Architect. You'll leave with an object list, the risks we see and a realistic timeline."
        primary={{ label: "Talk to an SAP expert", href: "/contact/" }}
        secondary={assessment}
      />
    </>
  );
}
