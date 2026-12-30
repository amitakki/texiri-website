import type { Metadata } from "next";
import { Check, CalendarClock, CodeXml, DatabaseZap, FileWarning } from "lucide-react";
import { Button, H2, Kicker, Section } from "@/components/ui";
import { CaseStudyCard, CTABand, FAQAccordion, Hero } from "@/components/sections";
import { relatedModules } from "@/components/diagrams";
import { ServicePanel } from "@/components/HeroPanel";
import { Callout, CaseCards, FeaturedOffer, ProblemCards, RelatedLinks, ServiceJsonLd, ServiceStats, ServiceTable, WhoFor } from "@/components/practice";
import { HashForward } from "@/components/HashForward";
import { caseBySlug, caseHref, caseTagLine } from "@/lib/case-studies";
import { heroService } from "@/lib/hero-services";
import { photos } from "@/lib/images";
import { offer } from "@/lib/offers";

// Founder brief (Dec 2026): the flagship practice page. Copy follows the brief section by section.
export const metadata: Metadata = {
  title: "SAP RE-FX & IFRS 16 Lease Accounting Specialists",
  description: "SAP RE-FX and C4RE implementation, RE Classic to RE-FX migration, S/4HANA migration and support. IFRS 16 and ASC 842 lease accounting. Our own 2Klicks tool for RE-FX mass data.",
  alternates: { canonical: "/sap/re-fx/" },
};

const healthCheck = offer("refx-health-check");

const problems = [
  { icon: CalendarClock, t: "IFRS 16 / ASC 842 close takes too long.", d: "Lease valuations, postings and disclosures are rebuilt in spreadsheets every month." },
  { icon: FileWarning, t: "Contract data is wrong or incomplete.", d: "Conditions, indexation, renewal options and custom fields don't match the signed lease." },
  { icon: CodeXml, t: "Mass changes need a developer.", d: "Reorganisations, company-code moves and condition updates wait weeks for a program." },
  { icon: DatabaseZap, t: "ECC to S/4HANA puts RE-FX at risk.", d: "Contracts, conditions and valuation history are the hardest objects to move. Companies still on RE Classic have no path to S/4HANA until they move to RE-FX first." },
];

const services: [string, string][] = [
  ["RE-FX implementation", "Business entities, buildings, properties, rental objects, architectural view, usage view"],
  ["Lease accounting", "Lessee and lessor contracts, IFRS 16 / ASC 842 valuation, postings, disclosures, integration with FI-AA"],
  ["Contract management", "Conditions, indexation, renewals and options, notice periods, sales-based rent, service-charge settlement"],
  ["C4RE", "Implementation and migration to SAP Cloud for Real Estate"],
  ["Migration", "ECC RE-FX to S/4HANA, and legacy or spreadsheet portfolios into RE-FX, using 2Klicks"],
  ["Support", "Incident, change and month-end support; mass changes with 2Klicks"],
  ["RE-FX health check", "A fixed-scope review of configuration, data quality and IFRS 16 process, with a prioritised fix list"],
  ["RE Classic to RE-FX migration", "Our speciality: mapping, conversion and reconciliation of RE Classic objects, contracts, conditions and postings into RE-FX, ahead of or as part of the S/4HANA move"],
];

const reClassic = [
  "Mapping RE Classic objects (business entities, properties, buildings, rental units, lease-outs and lease-ins) to the RE-FX data model",
  "Converting contracts with their conditions, rent adjustments, terms and business partners",
  "Redesigning processes for RE-FX: lease accounting under IFRS 16 / ASC 842, service-charge settlement and integration with FI-AA",
  "Loading and mass-correcting the converted data with 2Klicks, with reconciliation against RE Classic after every mock cycle",
  "Cutover planning so rent invoicing, postings and lease accounting keep running",
];

const faqs = [
  { q: "Do you implement both RE-FX and C4RE?", a: "Yes, both, and we migrate portfolios into either. We also convert RE Classic to RE-FX, which is a specialist service of ours." },
  { q: "Can you take over RE-FX support from another partner?", a: "Yes. We start with a two-week knowledge transfer and data review." },
  { q: "Can you work inside our SI's programme?", a: "Yes. We often run the RE-FX workstream inside a larger S/4HANA programme." },
  { q: "Do you provide RE-FX consultants for our team?", a: "Yes, onsite or offshore, for a phase or a go-live." },
];

const singapore = caseBySlug("singapore-re-classic-to-re-fx")!;
const cases = ["retail-usa", "telecom-refx-2klicks"].map((s) => caseBySlug(s)!);

export default function ReFxPage() {
  return (
    <>
      <Hero
        tone="navy"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "RE-FX & Lease Accounting", href: "/sap/re-fx/" }]}
        kicker="SAP RE-FX · RE Classic to RE-FX · C4RE · IFRS 16 · ASC 842"
        title="SAP RE-FX, done by people who build RE-FX tools."
        lead="Implementation, S/4HANA migration and support for real estate portfolios and lease accounting. We have architected RE-FX solutions for clients across real estate, retail, telecom and manufacturing, managing 100,000+ lease contracts, and our 2Klicks tool runs inside RE-FX at clients in the US, Europe and Australia."
        aside={<ServicePanel service="re-fx" />}
        asideWide
        actions={<><Button href={healthCheck.href} arrow data-track="cta_click">{healthCheck.label}</Button><Button href="/2klicks/" variant="outline-on-navy">See 2Klicks for RE-FX</Button></>}
      />

      <ServiceStats label="SAP RE-FX in numbers" stats={heroService("re-fx").stats} />

      <WhoFor photo={photos.offices}>Property groups, retailers, telecoms, utilities and any business with a large lease portfolio, on ECC, S/4HANA or SAP Cloud for Real Estate (C4RE).</WhoFor>

      <ProblemCards items={problems} kicker="SAP RE-FX" />

      <ServiceTable rows={services} kicker="SAP RE-FX" />

      <Section id="re-classic" labelledBy="rc-h" className="scroll-mt-20">
        <div className="grid gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <Kicker>Our speciality</Kicker>
            <H2 id="rc-h" className="max-w-[20ch]">RE Classic to RE-FX migration</H2>
            <p className="mt-6 max-w-[60ch] text-lg text-muted">SAP RE Classic is not available in S/4HANA. Every company still running it has to move its real estate data and processes to RE-FX before, or as part of, its S/4HANA programme. We are specialists in exactly this conversion.</p>
            <ul className="m-0 mt-8 list-none border-t-2 border-ink p-0">
              {reClassic.map((r) => <li key={r} className="grid grid-cols-[28px_1fr] gap-3 border-b border-hairline py-3.5 text-[17px]"><Check aria-hidden className="mt-0.5 size-5.5 text-accent-700" />{r}</li>)}
            </ul>
            <div className="mt-8"><Button href={offer("re-classic-assessment").href} variant="navy" arrow data-track="cta_click">Book a RE Classic to RE-FX assessment</Button></div>
          </div>
          <div className="self-start lg:sticky lg:top-24">
            <CaseStudyCard sector={caseTagLine(singapore)} title={singapore.cardTitle} metric={singapore.metric} metricLabel={singapore.metricLabel} href={caseHref(singapore)} photo={singapore.photo} />
          </div>
        </div>
      </Section>

      <Section labelledBy="klicks-h" tone="surface" ruled>
        <div className="flex flex-col gap-4">
          <Callout id="klicks-h" kicker="2Klicks in RE-FX" title="How 2Klicks helps in RE-FX" link={{ label: "Explore 2Klicks", href: "/2klicks/" }}>
            <p className="m-0">One Excel template per object: business entity, building, property, rental object, contract, contract offer. Mass creation by copy, cross-company-code transfer, condition download with values, memo fields, custom Z-fields, mass activation.</p>
          </Callout>
          <Callout id="ai-h" kicker="AI in RE-FX" title="Lease-to-system synchronisation" link={{ label: "AI for SAP", href: "/ai/" }}>
            <p className="m-0">Lease agreements run to hundreds of pages, and over the years what is in RE-FX drifts away from what was signed. Our AI reads the lease documents, including amendments and side letters, and compares them with RE-FX: terms and dates, rent and payment conditions, indexation, business partners and their roles, renewal and notice options, and more.</p>
            <p className="mb-0 mt-4">It reports every mismatch with the clause it came from and prepares the correction for loading with 2Klicks. No more manual, contract-by-contract checking of documents against SAP: your team reviews only the differences the AI finds.</p>
          </Callout>
        </div>
      </Section>

      <FeaturedOffer
        title="RE-FX health check"
        facts={[["Duration", "5 working days"], ["Price", "Fixed cost"]]}
        get={["Configuration review", "Data-quality scorecard on contracts and conditions", "IFRS 16 process gaps", "A prioritised fix list"]}
        cta={healthCheck}
      />

      <CaseCards cases={cases} title="RE-FX case studies" />

      <FAQAccordion id="faq-h" title="RE-FX questions" faqs={faqs} />
      <RelatedLinks items={relatedModules("re-fx")} />
      <CTABand title="Running RE-FX on ECC? Let's look at your contracts before the 2027 deadline does." note="A senior SAP consultant reads every enquiry and replies personally." primary={healthCheck} />
      <ServiceJsonLd name="SAP RE-FX and Lease Accounting" serviceType="SAP RE-FX implementation, migration and support" />
      <HashForward map={{ eam: "/sap/project-systems/", ps: "/sap/project-systems/", finance: "/sap/fico/" }} />
    </>
  );
}
