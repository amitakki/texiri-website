import type { Metadata } from "next";
import Link from "next/link";
import { PhotoSetFigure } from "@/components/PhotoSet";
import { Button, Kicker, H2, SiteImage } from "@/components/ui";
import { ShieldCheck, UserCheck, Wrench, LifeBuoy } from "lucide-react";
import { Breadcrumbs, CTABand, NumberedGrid } from "@/components/sections";
import { DeliveryNetwork } from "@/components/visuals";
import { LeadershipSection } from "@/components/LeadershipSection";
import { clientRegions, principles } from "@/lib/company";
import { DEMO_HREF, offices } from "@/lib/site";
import { offer } from "@/lib/offers";
import { csrLive } from "@/lib/photos/readiness";
import { getPhotos } from "@/lib/photos/store";
import { listedCsrEvents } from "@/lib/photos/view";
import { csrDisplayPhotos } from "@/lib/photos/schema";

export const metadata: Metadata = {
  title: "About Us: SAP RE-FX, PS and FICO Specialists",
  description: "Texiri Solutions specialises in SAP RE-FX, Project Systems and Finance. Founded in 2021 by an ex-SAP Labs engineer with 22+ years in SAP, with delivery centres in Vijayapura and Navi Mumbai and our own 2Klicks tool.",
  alternates: { canonical: "/about/" },
};

const principleIcons = { people: UserCheck, tools: Wrench, verify: ShieldCheck, support: LifeBuoy };
// Facts strip (founder brief, Dec 2026).
const facts: [string, string][] = [["2021", "Founded"], ["Aug 2026", "Private Limited since"], ["30", "People"], ["2", "Delivery centres"], ["10+", "Clients"], ["6+", "Countries"]];

export default async function AboutPage() {
  const photos = await getPhotos();
  const newestEvent = listedCsrEvents(photos)[0];
  const csrCover = newestEvent && csrDisplayPhotos(newestEvent)[0];
  const showCsr = await csrLive();
  return (
    <>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About", href: "/about/" }]} />
      <section aria-labelledby="hero-h" className="pb-[clamp(3.5rem,7vw,6rem)] pt-[clamp(2.5rem,6vw,5.5rem)]">
        <div className="hero-enter container-content">
          <Kicker>About Texiri</Kicker>
          <h1 id="hero-h" className="m-0 -ml-[0.04em] max-w-[22ch] text-display">An SAP specialist, founded by an SAP engineer.</h1>
          <div className="mt-8 grid items-end gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-6 lg:grid-cols-2">
            <p className="m-0 max-w-[52ch] text-lead text-muted">Texiri Solutions specialises in SAP RE-FX, Project Systems and Finance. We build our own tools and AI agents where manual work slows projects down.</p>
            <div className="flex flex-wrap gap-3"><Button href="#leadership">Meet the leadership</Button><Button href="/careers/" variant="secondary">Work with us</Button></div>
          </div>
        </div>
      </section>
      <section aria-label="Texiri in numbers" className="border-y-2 border-rule">
        <dl className="container-content m-0 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {facts.map(([v, k]) => <div key={k} className="flex flex-col-reverse border-hairline py-6 pr-4 lg:border-r lg:last:border-r-0"><dt className="mt-1 text-sm text-muted">{k}</dt><dd className="m-0 text-[clamp(1.5rem,3vw,2rem)] font-extrabold leading-none">{v}</dd></div>)}
        </dl>
      </section>

      <section aria-labelledby="story-h" className="py-section">
        <div className="container-content grid gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-8 lg:grid-cols-2">
          <div className="flex flex-col gap-8"><div><Kicker>Our story</Kicker><H2 id="story-h" className="max-w-[14ch]">Built from Vijayapura for SAP teams worldwide.</H2></div><PhotoSetFigure set={photos.office} ratio="aspect-[4/3]" /></div>
          <div className="flex max-w-[60ch] flex-col gap-4 text-[17px] leading-relaxed">
            <p className="m-0">Texiri began with one observation from 22+ years of SAP projects: the hardest weeks are rarely configuration. They are the data, especially leases, projects and finance balances.</p>
            <p className="m-0">So we built 2Klicks to load and change that data from Excel. Around these tools we built a team that goes deep on three modules, and a migration practice that moves data for every SAP module with Syniti and SAP Data Services.</p>
            <p className="m-0">We deliver from Vijayapura, Karnataka and Navi Mumbai to clients in the USA, Europe, Australia, the Middle East and Singapore.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-h" className="bg-surface py-section">
        <div className="container-content"><Kicker>How we work</Kicker><H2 id="how-h">Four commitments</H2><NumberedGrid items={principles.map((p) => ({ ...p, icon: principleIcons[p.icon] }))} cols={4} /></div>
      </section>

      <LeadershipSection photos={photos} />

      {showCsr && csrCover && (
        <section aria-labelledby="csr-h" className="surface-dark bg-navy-900 text-on-navy">
          <Link href="/about/csr/" className="container-content grid items-center gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-6 py-[clamp(3rem,6vw,5rem)] text-on-navy no-underline hover:text-on-navy md:grid-cols-2">
            <div>
              <Kicker onNavy>CSR at Texiri</Kicker>
              <h2 id="csr-h" className="m-0 max-w-[18ch] text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.08]">Giving back where we live and work</h2>
              <p className="mb-0 mt-4 max-w-[46ch] text-[17px] text-on-navy-muted">Our CSR activities and events, with photos from each one.</p>
              <span className="mt-4 inline-block font-extrabold text-accent">See our CSR events →</span>
            </div>
            <SiteImage {...csrCover} ratio="aspect-[16/10]" />
          </Link>
        </section>
      )}

      <section aria-labelledby="off-h" className="rule-section py-[clamp(4rem,9vw,7rem)]">
        <div className="container-content">
          <Kicker>Where we are</Kicker><H2 id="off-h">Two delivery centres, clients worldwide</H2>
          <div className="mt-[clamp(2.5rem,5vw,4rem)]">
            <DeliveryNetwork offices={offices.map((o) => ({ name: `${o.locality}, ${o.region}`, label: o.label }))} countries={clientRegions} />
            <p className="mb-0 mt-6 text-[15px] text-muted">Full addresses and opening hours are on the <Link href="/contact/" className="font-bold">contact page</Link>.</p>
          </div>
        </div>
      </section>

      <CTABand title="Talk to the people who will do the work." note="A senior consultant reads every enquiry and replies personally." primary={offer("migration-assessment")} secondary={{ label: "Request a 2Klicks demo", href: DEMO_HREF }} />
    </>
  );
}
