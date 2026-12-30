import type { Metadata } from "next";
import { Code2, LifeBuoy, MapPin, Clock, Users } from "lucide-react";
import { Button, H2, Kicker, Section, SiteImage } from "@/components/ui";
import { CTABand, FAQAccordion, Hero, NumberedGrid } from "@/components/sections";
import { ModulePanel } from "@/components/diagrams";
import { ServiceJsonLd } from "@/components/practice";
import { photos } from "@/lib/images";
import { offer } from "@/lib/offers";

// Founder brief (Dec 2026): replaces SAP Managed Services and SAP BTP & Development. Support, consultants and
// development for RE-FX, PS and FICO only.
export const metadata: Metadata = {
  title: "SAP RE-FX, PS & FICO Support and Consultants",
  description: "Application support, consultants and clean-core development for SAP RE-FX, Project Systems and FICO, from delivery centres in Vijayapura and Navi Mumbai.",
  alternates: { canonical: "/sap/support/" },
};

const support = offer("support");
const consultant = offer("consultant");

const ways = [
  { title: "Application support", body: "Incidents, changes, month-end and year-end support for RE-FX, PS and FICO, with agreed service levels. Mass changes handled with 2Klicks instead of new code.", icon: LifeBuoy },
  { title: "Consultants for your team", body: "RE-FX, PS, FICO and migration consultants who join your team for a phase, a backlog or a go-live.", icon: Users },
  { title: "Development and extensions", body: "ABAP, Fiori and SAP BTP extensions for RE-FX, PS and FICO, built clean-core so S/4HANA upgrades stay simple.", icon: Code2 },
];

const delivery = [
  { icon: MapPin, t: "Where", d: "Offshore from Vijayapura and Navi Mumbai, onsite when the work needs it." },
  { icon: Clock, t: "Support hours", d: "Set to each client's needs, agreed at the start of the engagement, including cover across US, European and Australian business hours where required." },
];

const faqs = [
  { q: "Can you support a system you didn't implement?", a: "Yes, after a short knowledge transfer and review of open incidents." },
  { q: "Do you cover Basis or other modules?", a: "We focus on RE-FX, PS and FICO. For Basis and other modules we work alongside your existing partner." },
  { q: "How quickly can a consultant join?", a: "Tell us the skills and dates; we propose matching profiles within 1 working day." },
];

export default function SupportPage() {
  return (
    <>
      <Hero
        tone="navy"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Support & extensions", href: "/sap/support/" }]}
        kicker="Support · Consultants · Development"
        title="RE-FX, PS and FICO support from the people who know them best."
        lead="Application support, mass changes, consultants for your team and custom development for the three modules we specialise in, onsite or from our delivery centres in Vijayapura and Navi Mumbai."
        aside={<ModulePanel caption="The three modules we support" />}
        actions={<><Button href={support.href} arrow data-track="cta_click">{support.label}</Button><Button href={consultant.href} variant="outline-on-navy">{consultant.label}</Button></>}
      />

      <Section labelledBy="ways-h" ruled>
        <Kicker>Support · Consultants · Development</Kicker>
        <H2 id="ways-h">Three ways we help</H2>
        <NumberedGrid items={ways} cols={3} />
      </Section>

      <Section labelledBy="del-h" tone="surface">
        <H2 id="del-h">Delivery model</H2>
        <div className="mt-[clamp(2rem,4vw,3rem)] grid gap-4 lg:grid-cols-2">
          <SiteImage {...photos.headphones} ratio="aspect-[21/9] lg:aspect-auto lg:min-h-64" />
          <ul className="m-0 grid list-none gap-4 p-0">
            {delivery.map((d) => (
              <li key={d.t} className="flex gap-4 card p-6">
                <d.icon aria-hidden className="mt-0.5 size-6 flex-none text-accent-700" />
                <div><h3 className="m-0 text-[19px]">{d.t}</h3><p className="m-0 mt-1.5 text-[15px] text-muted">{d.d}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <FAQAccordion id="faq-h" title="Support questions" faqs={faqs} />
      <CTABand title="Tell us how your RE-FX, PS or FICO system is supported today." note="A senior SAP consultant reads every enquiry and replies personally." primary={support} secondary={consultant} />
      <ServiceJsonLd name="SAP RE-FX, PS and FICO support" serviceType="SAP application support, consultants and development" />
    </>
  );
}
