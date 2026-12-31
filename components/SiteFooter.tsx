import Image from "next/image";
import Link from "next/link";
import { Instagram, Linkedin, MapPin } from "lucide-react";
import { CookieSettingsButton } from "./CookieSettingsButton";
import { FooterColumns } from "./FooterColumns";
import { isLive } from "@/lib/pages";
import { CSR_HREF, csrLive } from "@/lib/photos/readiness";
import { getAnalyticsId } from "@/lib/settings/store";
import { contact, offices } from "@/lib/site";

// Specialist repositioning (founder brief, Dec 2026). CSR drops out automatically while its page isn't ready (csrLive).
const cols: { title: string; links: [string, string][] }[] = [
  { title: "SAP Expertise", links: [["RE-FX & Lease Accounting", "/sap/re-fx/"], ["Project Systems", "/sap/project-systems/"], ["Finance (FICO)", "/sap/fico/"], ["Support & extensions", "/sap/support/"]] },
  { title: "Migration & AI", links: [["SAP data migration", "/migration/"], ["2Klicks", "/2klicks/"], ["AI for SAP", "/ai/"]] },
  { title: "Company", links: [["About", "/about/"], ["Case studies", "/case-studies/"], ["Insights", "/insights/"], ["Contact", "/contact/"]] },
  { title: "People & community", links: [["Careers", "/careers/"], ["Shambhavi 108", "/careers/shambhavi-108/"], ["AI Community", "/ai-community/"], ["CSR", "/about/csr/"]] },
];

export async function SiteFooter() {
  const showCsr = await csrLive();
  const analytics = Boolean(await getAnalyticsId());
  const visibleCols = cols.map((c) => ({ ...c, links: c.links.filter(([, href]) => (href === CSR_HREF ? showCsr : isLive(href))) as [string, string][] })).filter((c) => c.links.length > 0);
  return (
    <footer className="surface-dark bg-navy-900 text-on-navy">
      <div className="container-content pb-8 pt-16">
        <div className="grid gap-8 border-b border-on-navy/20 pb-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className="flex flex-col gap-4">
            <Image src="/texiri-logo.png" alt="Texiri Solutions" width={128} height={47} />
            <p className="m-0 max-w-[40ch] text-[15px] text-on-navy-muted">Texiri Solutions is an SAP specialist in RE-FX, Project Systems and Finance, and an SAP data migration practice built on Syniti ADM / ADMM, SAP BODS and our own tools.</p>
          </div>
          <div className="grid gap-6 text-[15px] sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <address className="flex flex-col gap-1.5 not-italic">
              <span className="text-xs font-semibold uppercase tracking-[0.1em] text-accent">Contact</span>
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex min-h-11 items-center text-on-navy no-underline hover:text-accent md:min-h-8">{contact.phoneDisplay}</a>
              <a href={`mailto:${contact.email}`} className="flex min-h-11 items-center text-on-navy no-underline hover:text-accent md:min-h-8">{contact.email}</a>
              <span className="text-on-navy-muted">{contact.hours}</span>
            </address>
            {offices.map((o) => (
              <address key={o.name} className="flex flex-col gap-1 not-italic text-on-navy-muted">
                <span className="mb-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-accent">{o.name}</span>
                {o.hq && <span>{contact.legalName}</span>}
                {o.street.map((line) => <span key={line}>{line}</span>)}
                <span>{o.locality}, {o.region} {o.postalCode}</span>
                <a href={o.mapUrl} target="_blank" rel="noopener" data-track="outbound_maps"
                  aria-label={`Get directions to the ${o.locality} office (opens Google Maps in a new tab)`}
                  className="flex min-h-11 items-center gap-1.5 self-start md:min-h-8 text-on-navy no-underline hover:text-accent"><MapPin aria-hidden className="size-4" />Get directions</a>
              </address>
            ))}
          </div>
        </div>
        <FooterColumns cols={visibleCols} />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-on-navy/20 pt-6 text-[13px] text-on-navy-muted">
          <span>© {new Date().getFullYear()} {contact.legalName}{contact.cin && <> · CIN {contact.cin}</>}</span>
          <nav aria-label="Legal" className="ml-auto flex flex-wrap gap-4">
            <Link href="/legal/privacy/" className="flex min-h-11 items-center text-on-navy">Privacy Policy</Link>
            <Link href="/legal/cookies/" className="flex min-h-11 items-center text-on-navy">Cookie Policy</Link>
            <Link href="/legal/terms/" className="flex min-h-11 items-center text-on-navy">Terms</Link>
            {analytics && <CookieSettingsButton className="flex min-h-11 items-center text-on-navy" />}
            <a href={contact.linkedin} target="_blank" rel="noopener" data-track="outbound_linkedin"
              aria-label="Texiri Solutions on LinkedIn (opens in a new tab)" className="grid size-11 place-items-center rounded-control border border-on-navy/40 text-on-navy hover:border-accent hover:text-accent">
              <Linkedin aria-hidden className="size-4.5" />
            </a>
            <a href={contact.instagram} target="_blank" rel="noopener" data-track="outbound_instagram"
              aria-label="Texiri Solutions on Instagram (opens in a new tab)" className="grid size-11 place-items-center rounded-control border border-on-navy/40 text-on-navy hover:border-accent hover:text-accent">
              <Instagram aria-hidden className="size-4.5" />
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
