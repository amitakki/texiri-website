import type { Metadata } from "next";
import { ClipboardCheck, Database, Hourglass, Scale } from "lucide-react";
import { Button, Section } from "@/components/ui";
import { CTABand, FAQAccordion, Hero } from "@/components/sections";
import { relatedModules } from "@/components/diagrams";
import { ServicePanel } from "@/components/HeroPanel";
import { Callout, FeaturedOffer, ProblemCards, RelatedLinks, ServiceJsonLd, ServiceStats, ServiceTable, WhoFor } from "@/components/practice";
import { heroService } from "@/lib/hero-services";
import { photos } from "@/lib/images";
import { offer } from "@/lib/offers";

// Founder brief (Dec 2026): FICO as the finance core that RE-FX and PS post into, not a generic FICO practice.
export const metadata: Metadata = {
  title: "SAP FICO Consultants: Finance, Asset Accounting & S/4HANA Migration",
  description: "SAP FI/CO implementation, support and S/4HANA Finance migration, specialising in RE-FX lease and PS project integration with Finance and Asset Accounting.",
  alternates: { canonical: "/sap/fico/" },
};

const assessment = offer("finance-migration-assessment");

const problems = [
  { icon: Scale, t: "Lease and project postings don't reconcile to the ledger.", d: "RE-FX and PS integration is set up once and never checked." },
  { icon: Hourglass, t: "Asset accounting is a month-end bottleneck.", d: "AuC settlement, depreciation runs and lease right-of-use assets need manual fixes." },
  { icon: Database, t: "Moving to S/4HANA Finance means a new data model.", d: "Universal Journal, new asset accounting and business partner all change how data must be migrated." },
  { icon: ClipboardCheck, t: "Open items and balances must match to the cent at cutover.", d: "And auditors need to see the proof." },
];

const services: [string, string][] = [
  ["FI implementation and support", "General ledger, AP, AR, bank, tax, period-end close"],
  ["Controlling", "Cost centres, internal orders, profitability, allocations"],
  ["Asset accounting", "New asset accounting, AuC, depreciation, right-of-use assets for IFRS 16"],
  ["Integration", "RE-FX to FI/FI-AA, PS settlement to CO and FI-AA, MM and SD account determination"],
  ["S/4HANA Finance migration", "Master data, open items, balances, asset values; reconciliation signed off every mock cycle"],
  ["Support", "Period-end close support, incident and change, mass updates with 2Klicks"],
];

const faqs = [
  { q: "Do you do full FICO implementations?", a: "Yes, with the strongest depth where FICO meets RE-FX and PS. For very large global finance transformations, we lead the workstreams around these integrations inside your SI's programme." },
  { q: "Do you support S/4HANA Finance and the Universal Journal?", a: "Yes, including new asset accounting and business partner migration." },
  { q: "Can you provide FICO consultants for period-end support?", a: "Yes, onsite or offshore." },
];

export default function FicoPage() {
  return (
    <>
      <Hero
        tone="navy"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Finance (FICO)", href: "/sap/fico/" }]}
        kicker="SAP FI · CO · Asset Accounting · S/4HANA Finance"
        title="SAP Finance that reconciles, from lease to ledger and project to asset."
        lead="We configure, migrate and support SAP FICO with a focus on the integrations that break most often: lease accounting from RE-FX, project settlement from PS, and asset accounting."
        aside={<ServicePanel service="fico" />}
        asideWide
        actions={<><Button href={assessment.href} arrow data-track="cta_click">{assessment.label}</Button><Button href={offer("fico-consultant").href} variant="outline-on-navy">Talk to a FICO consultant</Button></>}
      />

      <ServiceStats label="SAP FICO in numbers" stats={heroService("fico").stats} />

      <WhoFor photo={photos.coins}>CFO offices, financial controllers and SAP finance leads on ECC or S/4HANA, especially those with lease portfolios or capital projects.</WhoFor>

      <ProblemCards items={problems} kicker="SAP Finance (FICO)" />

      <ServiceTable rows={services} kicker="SAP Finance (FICO)" />

      <Section labelledBy="klicks-h">
        <Callout id="klicks-h" kicker="2Klicks in FI/CO" title="How 2Klicks helps in FI/CO" link={{ label: "Explore 2Klicks", href: "/2klicks/" }}>
          <p className="m-0">Mass creation and update of FI/CO master data from Excel templates, inside ECC or S/4HANA, with custom fields handled.</p>
        </Callout>
      </Section>

      <FeaturedOffer
        title="Finance migration assessment"
        facts={[["Duration", "3 working days"]]}
        get={["Finance object inventory", "Data-quality issues in master data and open items", "Reconciliation approach", "Migration risks and timeline"]}
        cta={assessment}
      />

      <FAQAccordion id="faq-h" title="Finance questions" faqs={faqs} />
      <RelatedLinks items={relatedModules("fico")} />
      <CTABand title="Make sure your ledger matches at cutover." note="A senior SAP consultant reads every enquiry and replies personally." primary={assessment} />
      <ServiceJsonLd name="SAP Finance (FICO)" serviceType="SAP FI/CO implementation, migration and support" />
    </>
  );
}
