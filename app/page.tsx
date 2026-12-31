import type { Metadata } from "next";
import { PageJsonLd } from "@/components/PageJsonLd";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, DatabaseZap, Landmark, Building2, Network, Scale, type LucideIcon } from "lucide-react";
import { Button, H2, Kicker, Section, SiteImage } from "@/components/ui";
import { DaysLeft } from "@/components/DaysLeft";
import { CaseStudyCard, CTABand, TestimonialCard } from "@/components/sections";
import { HeroCarousel } from "@/components/HeroCarousel";
import { KlicksFlow, Track } from "@/components/visuals";
import { caseBySlug, caseHref, caseTagLine } from "@/lib/case-studies";
import { testimonials } from "@/lib/company";
import { images } from "@/lib/images";
import { heroServices } from "@/lib/hero-services";
import { articles, INSIGHT_CATEGORIES } from "@/lib/insights";
import { offer } from "@/lib/offers";
import { isLive } from "@/lib/pages";
import { DEMO_HREF, EXPERT_HREF } from "@/lib/site";

// Founder brief (Dec 2026): within five seconds, a RE-FX, PS or FICO owner knows Texiri is the specialist for their
// module and their migration.
export const metadata: Metadata = {
  title: { absolute: "SAP RE-FX, PS & FICO Specialists | Texiri" },
  description: "SAP RE-FX, Project Systems and FICO specialists, plus SAP data migration to S/4HANA with Syniti ADM, SAP BODS and our own 2Klicks tool.",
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

const aiTiles: { t: string; d: string; image: { src: string; alt: string } }[] = [
  { t: "Lease documents in sync with RE-FX", d: "Compare lease documents with RE-FX on terms, payments and partners, and flag every mismatch, without line-by-line manual checking.", image: images.aiLeaseSync },
  { t: "Migration validation", d: "Catch mapping and data errors before mock loads.", image: images.aiMigrationCheck },
];

const cases = ["retail-usa", "utility-australia", "telecom-refx-2klicks"].map((s) => caseBySlug(s)!);
const insights = articles.filter((a) => isLive(a.href) && (INSIGHT_CATEGORIES as readonly string[]).includes(a.category)).slice(0, 3);

export default function HomePage() {
  return (
    <>
      <PageJsonLd type="WebPage" name={"Texiri Solutions: SAP RE-FX, PS & FICO Specialists"} description={metadata.description as string} path={"/"} />
      {/* The carousel is the whole hero: each card's title is its headline. The page's own h1 stays for search engines and screen readers. */}
      <section aria-labelledby="hero-h" >
        <h1 id="hero-h" className="sr-only">The SAP RE-FX, PS and FICO specialists.</h1>
        <HeroCarousel services={heroServices} label="Our SAP services" />
      </section>

      <Section labelledBy="mod-h">
        <div className="grid items-end gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-6 lg:grid-cols-2">
          <div><Kicker>SAP expertise</Kicker><H2 id="mod-h" className="max-w-[18ch]">Three modules. Deep, not wide.</H2></div>
          <p className="m-0 max-w-[60ch] text-lg text-muted">Most SAP partners cover everything. We go deep on the three modules where business rules, contracts and money meet, and where migrations most often slip.</p>
        </div>
        <div className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-6 md:grid-cols-3">
          {modules.map((m) => (
            <Link key={m.href} href={m.href} className={"card lift flex flex-col gap-3 p-6 no-underline hover:text-ink"}>
              <span className="mb-2 grid size-12 place-items-center rounded-control bg-accent"><m.icon aria-hidden className="size-6 text-navy-900" /></span>
              <h3 className="m-0 text-[22px]">{m.t}</h3>
              <p className="m-0 flex-1 text-[15px] text-muted">{m.d}</p>
              <span className="mt-1 flex items-center gap-2 text-[15px] font-extrabold">{m.link}<ArrowRight aria-hidden className="size-4.5 text-accent-700" /></span>
            </Link>
          ))}
        </div>
        <p className="mb-0 mt-6 text-[15px] text-muted">We also support the modules these connect to, such as PM and MM, when your programme needs it.</p>
      </Section>

      <Section labelledBy="mig-h" tone="navy" className="hero-glow sap-glow">
        <div className="grid items-end gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-6 lg:grid-cols-2">
          <div>
            <Kicker onNavy>Migration</Kicker>
            <H2 id="mig-h" className="max-w-[18ch] text-on-navy">ECC mainstream maintenance ends in 2027. Your data has to move first.</H2>
          </div>
          <div>
            <p className="m-0 max-w-[52ch] text-lg text-on-navy-muted">Data is the most common reason S/4HANA programmes slip. Our migration team works in Syniti ADM / ADMM and SAP BusinessObjects Data Services every day, across every module: business partners, materials, finance, procurement, assets, projects and leases.</p>
            <p className="card-navy mb-0 mt-6 inline-flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4">
              <strong className="text-3xl font-extrabold leading-none text-accent"><DaysLeft date="2027-12-31" fallback="31 Dec 2027" /></strong>
              <span className="max-w-[34ch] text-balance text-[15px] font-semibold leading-snug">SAP ECC 6.0 mainstream maintenance ends 31 December 2027.</span>
            </p>
          </div>
        </div>
        <div className="mt-[clamp(2.5rem,5vw,4rem)]"><Track label="Our migration approach: assess, move, reconcile" onNavy numbered items={migrationSteps} /></div>
        <Link href="/migration/" className="mt-8 inline-flex min-h-11 items-center gap-2 font-extrabold text-accent no-underline hover:text-on-navy">Explore our migration approach<ArrowRight aria-hidden className="size-4.5" /></Link>
      </Section>

      <Section labelledBy="ip-h">
        <div className="grid items-end gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-6 lg:grid-cols-2">
          <div>
            <Kicker>2Klicks</Kicker>
            <H2 id="ip-h" className="max-w-[16ch]">Our own tool for SAP mass data.</H2>
          </div>
          <div>
            <p className="m-0 max-w-[52ch] text-lg text-muted">Create, update and migrate RE-FX, PS and FI/CO data from Excel templates. Runs inside ECC and S/4HANA. No programs to develop. Up to 10× faster, up to 75% lower cost.</p>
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
          <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-2">
            {aiTiles.map((t) => (
              <li key={t.t} className="surface-dark flex flex-col gap-3 rounded-card bg-navy-900 p-4 pb-6 text-on-navy shadow-card">
                <SiteImage {...t.image} sizes="(min-width: 1024px) 30vw, 100vw" className="mb-2" />
                <h3 className="m-0 px-2 text-xl text-on-navy">{t.t}</h3>
                <p className="m-0 px-2 text-[15px] text-on-navy-muted">{t.d}</p>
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
          {cases.map((c) => <CaseStudyCard key={c.slug} sector={caseTagLine(c)} title={c.cardTitle} metric={c.metric} metricLabel={c.metricLabel} href={caseHref(c)} photo={c.photo} />)}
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
              <Link key={a.href} href={a.href} className="card lift flex flex-col gap-3 p-3 pb-6 no-underline hover:text-ink">
                <SiteImage {...a.image} alt="" sizes="(min-width: 768px) 33vw, 100vw" />
                <span className="mt-1 px-3 text-xs font-semibold uppercase tracking-[0.1em] text-accent-700">{a.category}</span>
                <h3 className="m-0 px-3 text-xl leading-tight">{a.title}</h3>
              </Link>
            ))}
          </div>
        </Section>
      )}

      <CTABand
        title="Talk to a RE-FX, PS or FICO specialist."
        note="Get a free migration assessment with our Senior Migration Architect. You'll leave with an object list, the risks we see and a realistic timeline."
        primary={{ label: "Talk to an SAP expert", href: EXPERT_HREF }}
        secondary={assessment}
      />
    </>
  );
}
