import type { Metadata } from "next";
import { FolderSync, Gauge, Network, Unlink } from "lucide-react";
import { Button, Section } from "@/components/ui";
import { CTABand, FAQAccordion, Hero } from "@/components/sections";
import { relatedModules } from "@/components/diagrams";
import { ServicePanel } from "@/components/HeroPanel";
import { Callout, CaseCards, FeaturedOffer, ProblemCards, RelatedLinks, ServiceJsonLd, ServiceStats, ServiceTable, WhoFor } from "@/components/practice";
import { caseBySlug } from "@/lib/case-studies";
import { heroService } from "@/lib/hero-services";
import { photos } from "@/lib/images";
import { offer } from "@/lib/offers";

// Founder brief (Dec 2026): Project Systems becomes its own practice, for capital-projects controllers and PMOs.
export const metadata: Metadata = {
  title: "SAP Project Systems (PS) Consultants & S/4HANA Migration",
  description: "SAP PS implementation, migration and support for capital projects: WBS design, budgets, settlement to assets and S/4HANA migration of open projects.",
  alternates: { canonical: "/sap/project-systems/" },
};

const assessment = offer("ps-migration-assessment");

const problems = [
  { icon: Unlink, t: "Project costs don't tie to finance.", d: "Settlement rules, results analysis and AuC postings are set up inconsistently." },
  { icon: Network, t: "WBS structures grew without design.", d: "Thousands of elements, mixed standards, no clean reporting." },
  { icon: Gauge, t: "Budget control is weak.", d: "Availability control is switched off or ignored, so overruns appear at month-end." },
  { icon: FolderSync, t: "PS migration is underestimated.", d: "Open projects, commitments, budgets and settlement history are hard to move to S/4HANA." },
];

const services: [string, string][] = [
  ["PS implementation", "Project profiles, WBS and network design, milestones, status management"],
  ["Planning and budgeting", "Cost planning, budgets, availability control, Investment Management (IM) integration"],
  ["Costs and settlement", "Results analysis, settlement rules, AuC to fixed assets, integration with FI-AA and CO"],
  ["Integration", "PS with MM (procurement), PM (maintenance orders), SD (customer projects) and RE-FX (property development)"],
  ["Migration", "Open projects, WBS hierarchies, budgets, commitments and settlement rules to S/4HANA, with 2Klicks"],
  ["Support", "Month-end and period-close support, mass WBS changes, reporting"],
];

const faqs = [
  { q: "Do you cover Investment Management with PS?", a: "Yes, including programme structures and budget distribution." },
  { q: "Can you migrate open projects mid-life?", a: "Yes, with budgets, commitments and settlement rules, reconciled to finance." },
  { q: "Do you work with Primavera or MS Project integration?", a: "Yes. We integrate SAP PS with Primavera and Microsoft Project, so schedules and progress flow between your planning tools and SAP." },
];

const utility = caseBySlug("utility-australia")!;

export default function ProjectSystemsPage() {
  return (
    <>
      <Hero
        tone="navy"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Project Systems", href: "/sap/project-systems/" }]}
        kicker="SAP Project Systems · Capital projects · Investment management"
        title="Capital projects in SAP PS, planned, costed and settled correctly."
        lead="We implement, migrate and support SAP Project Systems for utilities, infrastructure, energy and manufacturing, from WBS design to settlement into assets."
        aside={<ServicePanel service="ps" />}
        asideWide
        actions={<><Button href={assessment.href} arrow data-track="cta_click">{assessment.label}</Button><Button href={offer("ps-consultant").href} variant="outline-on-navy">Talk to a PS consultant</Button></>}
      />

      <ServiceStats label="SAP Project Systems in numbers" stats={heroService("ps").stats} />

      <WhoFor photo={photos.windFarm}>Project controllers, PMOs and finance teams running capital programmes, shutdowns, turnarounds or customer projects in SAP.</WhoFor>

      <ProblemCards items={problems} kicker="SAP Project Systems" />

      <ServiceTable rows={services} kicker="SAP Project Systems" />

      <Section labelledBy="klicks-h">
        <Callout id="klicks-h" kicker="2Klicks in PS" title="How 2Klicks helps in PS" link={{ label: "Explore 2Klicks", href: "/2klicks/" }}>
          <p className="m-0">Mass creation and update of WBS elements, settlement rules and budgets from Excel, on ECC or S/4HANA, without new programs.</p>
        </Callout>
      </Section>

      <FeaturedOffer
        title="PS migration assessment"
        facts={[["Duration", "3 working days"]]}
        get={["Inventory of open projects and objects in scope", "Data-quality issues", "Settlement and budget risks", "Migration approach and timeline"]}
        cta={assessment}
      />

      <CaseCards cases={[{ ...utility, cardTitle: "Project Systems, Plant Maintenance and Finance data migrated to S/4HANA for a top Australian utility", metricLabel: "WBS elements migrated, operations running throughout" }]} title="Project Systems case study" />

      <FAQAccordion id="faq-h" title="Project Systems questions" faqs={faqs} />
      <RelatedLinks items={relatedModules("ps")} />
      <CTABand title="Moving capital projects to S/4HANA? Start with the open ones." note="A senior SAP consultant reads every enquiry and replies personally." primary={assessment} />
      <ServiceJsonLd name="SAP Project Systems" serviceType="SAP Project Systems implementation, migration and support" />
    </>
  );
}
