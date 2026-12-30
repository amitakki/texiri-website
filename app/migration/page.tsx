import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck, Database, DatabaseZap, Filter, PencilRuler, Repeat, Rocket, ShieldCheck, Upload } from "lucide-react";
import { EccTimeline, Track } from "@/components/visuals";
import { Button, Diagram, H2, Kicker, Placeholder, Section, SiteImage } from "@/components/ui";
import { Breadcrumbs, CTABand, NumberedGrid, TestimonialCard } from "@/components/sections";
import { FeaturedOffer, ServiceJsonLd, ServiceTable } from "@/components/practice";
import { migrationStats, testimonials } from "@/lib/company";
import { images } from "@/lib/images";
import { offer } from "@/lib/offers";

// Founder brief (Dec 2026): the Migration practice covers every SAP module, led by Syniti ADM / ADMM and SAP BODS.
export const metadata: Metadata = {
  title: "SAP Data Migration Specialists: Syniti ADM & SAP BODS",
  description: "SAP data migration to S/4HANA across all modules, led by Syniti ADM / ADMM and SAP BODS specialists, with our own 2Klicks accelerator.",
  alternates: { canonical: "/migration/" },
};

const assessment = offer("migration-assessment");
const architect = offer("migration-architect");

const platforms = [
  { t: "Syniti ADM / ADMM", d: "Migration design and build in Syniti Advanced Data Migration and Syniti Migrate: target design, mapping, rules, cleansing, construction, load and reconciliation reporting. Suited to large, multi-wave programmes that need governance and audit trails." },
  { t: "SAP BusinessObjects Data Services (BODS)", d: "Extraction, transformation, validation and loading jobs in SAP Data Services, including Rapid Data Migration content, Information Steward for data-quality profiling, and loads via IDocs, BAPIs and the Migration Cockpit staging tables." },
];

const objects: [string, string][] = [
  ["Master data", "Business partners (customers, vendors), materials, bills of material, routings, banks"],
  ["Finance & controlling", "GL, cost and profit centres, open items, balances, fixed assets"],
  ["Procurement & sales", "Purchasing info records, contracts, open POs, sales orders, pricing conditions"],
  ["Asset management & projects", "Equipment, functional locations, maintenance plans, projects, WBS, budgets"],
  ["Real estate", "RE-FX business entities, buildings, rental objects, contracts and conditions; RE Classic to RE-FX conversion"],
  ["Logistics & inventory", "Stock, batches, storage locations, warehouse data"],
  ["Non-SAP and legacy", "Data from legacy ERPs, spreadsheets and bespoke systems into SAP"],
];

const phases = [
  { name: "Assess", icon: ClipboardCheck, d: "Data audit, object inventory, tool choice, migration strategy.", out: "Assessment report" },
  { name: "Design", icon: PencilRuler, d: "Target design, mapping specifications and cleansing rules in Syniti or BODS.", out: "Signed mapping" },
  { name: "Cleanse data", icon: DatabaseZap, d: "Repeatable extraction, profiling, de-duplication and enrichment with data owners.", out: "Data-quality scorecard" },
  { name: "Mock loads", icon: Repeat, repeats: true, d: "Full loads into a test system, reconciled with data owners. What fails is fixed and loaded again.", out: "Reconciliation sign-off per cycle" },
  { name: "Cutover", icon: Rocket, d: "Runbook, final load, reconciliation, hypercare, and SAP MDG rules where needed.", out: "Signed cutover report" },
];

const scenarios: [string, string][] = [
  ["Greenfield", "A new S/4HANA system, with only the data you choose to carry over."],
  ["Brownfield", "Convert your existing ECC system, with the data cleansed before conversion."],
  ["Selective (bluefield)", "Move chosen companies, modules or history and leave the rest behind."],
  ["Mergers, carve-outs and consolidation", "Combine or split systems and entities in one S/4HANA landscape."],
  ["Legacy to SAP", "Bring data from non-SAP systems and spreadsheets into SAP."],
];

// The same flow as the diagram, short enough for the hero.
const flow = [
  { t: "Extract", d: "ECC, legacy systems, Excel", icon: Database },
  { t: "Cleanse", d: "Profile, map, validate", icon: Filter },
  { t: "Load", d: "Simulate, then load", icon: Upload },
  { t: "Reconcile", d: "Counts and values match", icon: ShieldCheck },
];

const engage = [
  { title: "A full migration workstream", body: "Inside an S/4HANA programme, with clear hand-offs to your SI." },
  { title: "Syniti or BODS specialists", body: "Consultants and developers who join your team." },
  { title: "A readiness assessment", body: "A data-quality and readiness check on ECC, before the programme starts. Details below." },
];

export default function MigrationPage() {
  return (
    <>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "SAP data migration", href: "/migration/" }]} />
      <section aria-labelledby="hero-h" className="pb-[clamp(3.5rem,7vw,6rem)] pt-[clamp(2.5rem,6vw,5.5rem)]">
        <div className="container-content grid items-start gap-[clamp(2.5rem,5vw,5rem)] lg:grid-cols-[1.2fr_1fr]">
          <div className="hero-enter">
            <Kicker>ECC to S/4HANA · Legacy to SAP · SAP to SAP</Kicker>
            <h1 id="hero-h" className="m-0 -ml-[0.04em] max-w-[22ch] text-display">SAP data migration, run by Syniti and BODS specialists.</h1>
            <p className="mt-6 max-w-[52ch] text-lead text-muted">We plan, extract, cleanse, load and reconcile data for ECC to S/4HANA, legacy to SAP and SAP to SAP programmes, across every module. Our consultants work in Syniti ADM / ADMM and SAP Data Services every day, and our own tools speed up the hardest objects.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={assessment.href} arrow data-track="cta_click">{assessment.label}</Button>
            </div>
          </div>
          <div className="hero-enter-late flex flex-col gap-6">
            <div className="border-t-4 border-ink bg-surface p-8">
              <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">The business challenge</span>
              <p className="mb-0 mt-3 text-xl font-semibold leading-[1.45]">Data is one of the most common reasons S/4HANA timelines slip. Programmes are built late, mock loads fail on custom fields, and reconciliation drags into cutover.</p>
            </div>
            <div className="border-2 border-ink p-6">
              <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">How we move your data</span>
              <ol className="m-0 mt-4 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-4">
                {flow.map(({ t, d, icon: Icon }) => (
                  <li key={t} className="flex flex-col gap-1.5 border-t-4 border-accent bg-surface p-3">
                    <Icon aria-hidden className="size-6 text-accent-700" />
                    <strong className="text-[17px]">{t}</strong>
                    <span className="text-sm text-muted">{d}</span>
                  </li>
                ))}
              </ol>
              <p className="m-0 mt-4 flex items-center gap-2 text-[15px] font-semibold"><Repeat aria-hidden className="size-4 shrink-0 text-accent-700" />Mock loads repeat until the data reconciles.</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Data migration in numbers" className="border-y-2 border-rule">
        <dl className="container-content m-0 grid grid-cols-2 lg:grid-cols-5">
          {migrationStats.map((st) => (
            <div key={st.label} className="flex flex-col max-lg:last:col-span-2 border-hairline py-7 pr-6 lg:border-r lg:last:border-r-0 lg:pl-6 lg:first:pl-0">
              <dt className="order-2 mt-2 text-sm text-muted">
                {st.label}
                {st.placeholder && <span className="mt-3 block"><Placeholder>SAMPLE</Placeholder></span>}
              </dt>
              <dd className="order-1 m-0 text-[clamp(2rem,4vw,2.75rem)] font-extrabold leading-none">{st.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Section labelledBy="now-h" tone="navy">
        <Kicker onNavy>Why it matters now</Kicker>
        <H2 id="now-h" className="text-on-navy">The ECC clock is running.</H2>
        <div className="mt-[clamp(2.5rem,5vw,4rem)]"><EccTimeline /></div>
      </Section>

      <Section labelledBy="plat-h">
        <Kicker>Our speciality</Kicker>
        <H2 id="plat-h" className="max-w-[20ch]">The migration platforms</H2>
        <ul className="m-0 mt-[clamp(2.5rem,5vw,4rem)] grid list-none gap-4 p-0 lg:grid-cols-2">
          {platforms.map((p) => (
            <li key={p.t} className="flex flex-col gap-3 border-t-4 border-accent bg-surface p-[clamp(1.25rem,3vw,2rem)]">
              <h3 className="m-0 text-[clamp(1.375rem,2.4vw,1.75rem)]">{p.t}</h3>
              <p className="m-0 text-[17px] text-muted">{p.d}</p>
            </li>
          ))}
        </ul>
        <p className="mb-0 mt-6 max-w-[70ch] text-[17px]">We also work with the S/4HANA Migration Cockpit and the Migrate Your Data app, LTMC/LTMOM and LSMW, and fit into whichever toolset your programme or SI has chosen.</p>
      </Section>

      <Section labelledBy="flow-h" ruled>
        <Kicker>How it works</Kicker>
        <H2 id="flow-h" className="max-w-[20ch]">How your data moves to S/4HANA</H2>
        <p className="mt-6 max-w-[62ch] text-lead text-muted">The same flow runs through the five phases below: extract and cleanse in a staging area, load through SAP&apos;s own interfaces, and reconcile before anything goes live.</p>
        <SiteImage {...images.dataMigrationMobile} ratio="aspect-[640/2428]" className="mx-auto mt-[clamp(2.5rem,5vw,4rem)] max-w-[34rem] md:hidden" sizes="34rem" />
        <div className="hidden md:block"><Diagram {...images.dataMigration} ratio="aspect-[1672/941]" mobileWidth="60rem" className="mx-auto mt-[clamp(2.5rem,5vw,4rem)] max-w-[62rem]" sizes="62rem" /></div>
      </Section>

      <ServiceTable id="mig-h" rows={objects} kicker="All modules" title="What we migrate" firstColumn="Area" />

      <Section labelledBy="app-h">
        <Kicker>Our approach</Kicker>
        <H2 id="app-h">Five phases, each with something you can sign</H2>
        <div className="mt-[clamp(2.5rem,5vw,4rem)]">
          <Track
            label="Migration approach: five phases"
            rowFrom="lg"
            numbered
            items={phases.map((p) => ({
              label: p.name,
              icon: p.icon,
              badge: p.repeats ? "Repeats until reconciled" : undefined,
              note: <>{p.d}<span className="mt-2 block text-xs font-semibold uppercase tracking-[0.08em]">Deliverable</span><strong className="block text-ink">{p.out}</strong></>,
            }))}
          />
        </div>
      </Section>

      <Section labelledBy="sc-h" tone="surface" ruled>
        <Kicker>Scenarios</Kicker>
        <H2 id="sc-h" className="max-w-[26ch]">Whatever route you take to S/4HANA</H2>
        <ul className="m-0 mt-[clamp(2rem,4vw,3rem)] grid list-none gap-x-6 gap-y-8 p-0 sm:grid-cols-2 lg:grid-cols-5">
          {scenarios.map(([t, d]) => (
            <li key={t} className="border-t-2 border-ink pt-4">
              <h3 className="m-0 text-[19px]">{t}</h3>
              <p className="mb-0 mt-2 text-[15px] text-muted">{d}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="kp-h" tone="navy">
        <div className="grid items-center gap-x-8 gap-y-6 md:grid-cols-2">
          <div>
            <Kicker onNavy>Our accelerator</Kicker>
            <H2 id="kp-h" className="max-w-[18ch] text-on-navy">2Klicks</H2>
            <p className="mt-4 max-w-[46ch] text-[17px] text-on-navy-muted">Loads and mass updates for RE-FX, PS and FI/CO from Excel, where those modules are in scope.</p>
          </div>
          <div className="flex flex-wrap gap-3"><Button href="/2klicks/">Explore 2Klicks</Button></div>
        </div>
      </Section>

      <Section labelledBy="eng-h">
        <Kicker>Work with us</Kicker>
        <H2 id="eng-h">Ways to engage</H2>
        <NumberedGrid items={engage} cols={3} />
      </Section>

      <FeaturedOffer
        title="Migration assessment"
        facts={[["Price", "Free"], ["With", "Our Senior Migration Architect"]]}
        get={["Object inventory", "Data risks", "Tool recommendation", "Approach and realistic timeline"]}
        cta={assessment}
      />

      {/* Proof kept until the migration counts are supplied (content decision D16). */}
      <Section labelledBy="proof-h">
        <div className="grid gap-[clamp(2.5rem,5vw,5rem)] lg:grid-cols-2">
          <div>
            <h2 id="proof-h" className="mb-4 mt-0 text-kicker font-semibold uppercase tracking-[0.1em] text-accent-700">Proof</h2>
            <TestimonialCard {...testimonials.utility} />
          </div>
          <Link href="/case-studies/utility-australia/" className="flex flex-col gap-3 border-t-4 border-ink bg-surface p-8 no-underline" data-track="case_study_view">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Case study · PS · FICO · Migration · Utilities · Australia</span>
            <h3 className="m-0 text-2xl">Project Systems and Finance data migrated to S/4HANA for a top Australian utility</h3>
            <p className="m-0 text-muted">20,000+ WBS elements migrated with SAP BODS and Syniti ADM, zero data loss at cutover, and operations running throughout.</p>
            <span className="font-extrabold">Read the case study →</span>
          </Link>
        </div>
      </Section>

      <CTABand title="Get a data-readiness view of your S/4HANA migration." note="A senior consultant reads every enquiry and replies personally." primary={assessment} secondary={architect} />
      <ServiceJsonLd name="SAP Data Migration" serviceType="SAP data migration" />
    </>
  );
}
