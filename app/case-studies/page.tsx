import type { Metadata } from "next";
import { PageJsonLd } from "@/components/PageJsonLd";
import { Button } from "@/components/ui";
import { CTABand, Hero } from "@/components/sections";
import { CaseFilter } from "@/components/CaseFilter";
import { CASE_MODULES, caseHref, caseTagLine, listedCaseStudies } from "@/lib/case-studies";
import { offer } from "@/lib/offers";
import { EXPERT_HREF } from "@/lib/site";

export const metadata: Metadata = {
  title: "SAP RE-FX, PS & FICO Case Studies",
  description: "SAP case studies: IFRS 16 lease accounting for a US retailer, PS and Finance migrated to S/4HANA for an Australian utility, RE Classic to RE-FX in Singapore.",
  alternates: { canonical: "/case-studies/" },
};

const cards = listedCaseStudies.map((c) => ({ slug: c.slug, href: caseHref(c), tagLine: caseTagLine(c), title: c.cardTitle, metric: c.metric, metricLabel: c.metricLabel, summary: c.summary, photo: c.photo, modules: c.modules }));

export default function CaseStudiesPage() {
  return (
    <>
      <PageJsonLd type="CollectionPage" name={metadata.title as string} description={metadata.description as string} path={"/case-studies/"} />
      <Hero
        tone="navy"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Case studies", href: "/case-studies/" }]}
        kicker="Case studies"
        title="RE-FX, PS and FICO, delivered."
        lead="Selected programmes where our consultants and tools moved and managed the hardest SAP data."
        actions={<Button href={EXPERT_HREF} arrow data-track="cta_click" data-vertical="sap">Talk to an SAP expert</Button>}
      />
      <section aria-label="All case studies" className="pb-section pt-[clamp(2.5rem,5vw,4rem)]">
        <div className="container-content"><CaseFilter cases={cards} modules={CASE_MODULES} /></div>
      </section>
      <CTABand title="Planning something similar? Talk to the team that delivered it." note="A senior SAP consultant reads every enquiry and replies personally." primary={{ label: "Talk to an SAP expert", href: EXPERT_HREF }} secondary={offer("migration-assessment")} />
    </>
  );
}
