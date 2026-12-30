import type { Metadata } from "next";
import { getPhotos } from "@/lib/photos/store";
import Link from "next/link";
import { Suspense } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { PhotoSetFigure } from "@/components/PhotoSet";
import { Hero, NumberedGrid } from "@/components/sections";
import { keepWhole } from "@/components/ui";
import { ContactEnquiryForm } from "@/components/ContactEnquiryForm";
import { ContactHeadline } from "@/components/ContactHeadline";
import { EnquiryForm } from "@/components/EnquiryForm";
import { CONTACT_HEADLINE } from "@/lib/offers";
import { DEMO_HREF, contact, offices } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact: SAP RE-FX, PS, FICO and Data Migration",
  description: "Contact Texiri Solutions about SAP RE-FX and lease accounting, Project Systems, Finance (FICO), data migration with Syniti or BODS, 2Klicks demos, AI for SAP, or support and consultants. A senior consultant reads every enquiry and replies personally.",
  alternates: { canonical: "/contact/" },
};

const others = [["Jobs and Shambhavi 108", "/careers/"], ["Join the TEXIRI AI Community", "/ai-community/join/"], ["Book a 2Klicks demo", DEMO_HREF]];
const next = [
  { title: "A senior reply", body: "The right practice lead reads your note and emails you directly." },
  { title: "A scoping call", body: "30 minutes on your landscape, timeline and constraints. An NDA first if you need one." },
  { title: "A clear proposal", body: "Scope, team and approach in writing, or an honest referral if we're not the fit." },
];

export default async function ContactPage() {
  return (
    <>
      <Hero
        tone="navy"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact", href: "/contact/" }]}
        kicker="Contact"
        title={<Suspense fallback={keepWhole(CONTACT_HEADLINE)}><ContactHeadline /></Suspense>}
        lead="A senior consultant reads every enquiry and replies personally. No sales sequence, no call centre."
      />
      <section aria-label="Enquiry form and contact details" className="py-[clamp(2rem,5vw,4.5rem)]">
        <div className="container-content grid items-start gap-x-[clamp(2rem,4vw,4rem)] gap-y-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="card mb-6 px-5 py-4 lg:hidden">
              <p className="m-0 text-[15px] text-muted">Prefer to talk? {contact.hours}</p>
              <div className="flex flex-wrap gap-x-6">
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex min-h-11 items-center gap-2 font-extrabold no-underline"><Phone aria-hidden className="size-4.5" />{contact.phoneDisplay}</a>
                <a href={`mailto:${contact.email}`} className="flex min-h-11 items-center gap-2 font-extrabold no-underline"><Mail aria-hidden className="size-4.5" />{contact.email}</a>
              </div>
            </div>
            <div className="card-white p-[clamp(1.25rem,3vw,2.25rem)]">
            <h2 id="form-h" className="mb-6 mt-0 text-[clamp(1.5rem,2.6vw,2rem)]">Send an enquiry</h2>
            {/* ?type= and ?offer= (e.g. /contact/?type=refx&offer=refx-health-check) preselect the enquiry type and start the message on the client, keeping this page static (lib/offers.ts) */}
            <Suspense fallback={<EnquiryForm headingId="form-h" />}><ContactEnquiryForm headingId="form-h" /></Suspense>
            </div>
          </div>
          <aside aria-label="Contact details" className="flex flex-col gap-8">
            <div className="surface-dark flex flex-col gap-3 rounded-card bg-navy-900 p-6 text-on-navy max-lg:hidden">
              <span className="text-xs font-semibold uppercase tracking-[0.1em] text-accent">Direct</span>
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex min-h-11 items-center gap-2.5 text-[22px] font-extrabold text-on-navy no-underline hover:text-accent"><Phone aria-hidden className="size-5" />{contact.phoneDisplay}</a>
              <a href={`mailto:${contact.email}`} className="flex min-h-11 items-center gap-2.5 text-[22px] font-extrabold text-on-navy no-underline hover:text-accent"><Mail aria-hidden className="size-5" />{contact.email}</a>
              <span className="text-[15px] text-on-navy-muted">{contact.hours}</span>
            </div>
            <div>
              <h2 className="mb-3 mt-0 text-kicker font-semibold uppercase tracking-[0.1em] text-muted">Offices</h2>
              <PhotoSetFigure set={(await getPhotos()).office} ratio="aspect-[2/1]" className="mb-4" sizes="(min-width: 1024px) 40vw, 100vw" />
              <div className="grid gap-4 sm:grid-cols-2">
                {offices.map((o) => (
                  <address key={o.name} className="card p-5 not-italic">
                    <strong className="text-lg">{o.name}</strong>
                    <div className="mt-1 text-[15px] text-muted">{o.hq && <div>{contact.legalName}</div>}{o.street.map((line) => <div key={line}>{line}</div>)}{o.locality}, {o.region} {o.postalCode}<div>India</div></div>
                    <a href={o.mapUrl} target="_blank" rel="noopener" data-track="outbound_maps"
                      aria-label={`Get directions to the ${o.locality} office (opens Google Maps in a new tab)`}
                      className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-bold"><MapPin aria-hidden className="size-4" />Get directions</a>
                  </address>
                ))}
              </div>
            </div>
            <div>
              <h2 className="mb-3 mt-0 text-kicker font-semibold uppercase tracking-[0.1em] text-muted">Not a project enquiry?</h2>
              <ul className="card m-0 list-none px-5">
                {others.map(([l, h]) => <li key={h} className="border-b border-hairline last:border-b-0"><Link href={h} className="flex min-h-14 items-center justify-between gap-4 font-bold no-underline">{l}<span aria-hidden>→</span></Link></li>)}
              </ul>
            </div>
          </aside>
        </div>
      </section>
      <section aria-labelledby="next-h" className="rule-section bg-surface py-[clamp(3.5rem,7vw,6rem)]">
        <div className="container-content"><h2 id="next-h" className="m-0 text-[clamp(1.625rem,3vw,2.25rem)]">What happens after you send it</h2><NumberedGrid items={next} cols={3} /></div>
      </section>
    </>
  );
}
