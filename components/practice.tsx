import Link from "next/link";
import { ArrowRight, Check, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button, H2, Kicker, Placeholder, Section, SiteImage } from "./ui";
import { FoldCards } from "./Fold";
import { CaseStudyCard } from "./sections";
import type { HeroStat } from "@/lib/hero-services";
import type { SiteImageData } from "@/lib/images";
import { caseHref, caseTagLine, type CaseStudy } from "@/lib/case-studies";
import { jsonLd as toJsonLd } from "@/lib/json-ld";
import { ORG_ID } from "@/lib/site";

/*
 * Building blocks shared by the practice pages (RE-FX, Project Systems, FICO, Support, Migration), written to the
 * founder's specialist-repositioning brief (Dec 2026): who it's for, the problems we solve, what we do, the featured
 * offer and case studies.
 */

/** A service's figures in a strip under its hero. Module pages pass the stats of their home hero card, so the two always match. */
export function ServiceStats({ label, stats }: { label: string; stats: HeroStat[] }) {
  return (
    <section aria-label={label} className="border-y border-hairline">
      <dl className={`container-content m-0 grid ${stats.length > 3 ? "grid-cols-2 lg:grid-cols-5" : "sm:grid-cols-3"}`}>
        {stats.map((st) => (
          <div key={st.label} className={`flex flex-col border-hairline py-7 pr-6 ${stats.length > 3 ? "max-lg:last:col-span-2 lg:border-r lg:last:border-r-0 lg:pl-6 lg:first:pl-0" : "max-sm:border-b max-sm:last:border-b-0 sm:border-r sm:pl-6 sm:first:pl-0 sm:last:border-r-0"}`}>
            <dt className="order-2 mt-2 text-sm text-muted">
              {st.label}
              {st.placeholder && <span className="mt-3 block"><Placeholder>SAMPLE</Placeholder></span>}
            </dt>
            <dd data-count className="order-1 m-0 text-[clamp(2rem,4vw,2.75rem)] font-extrabold leading-none">{st.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** "Who it's for": one line naming the buyer, beside a photo of the kind of thing they run. */
export function WhoFor({ children, photo }: { children: ReactNode; photo: SiteImageData }) {
  return (
    <section aria-labelledby="who-h" className="border-b border-hairline">
      <div className="container-content grid items-center gap-x-[clamp(2rem,5vw,5rem)] gap-y-6 py-[clamp(1.75rem,4vw,3.5rem)] md:grid-cols-2">
        <div>
          <h2 id="who-h" className="m-0 text-kicker font-semibold uppercase tracking-[0.1em] text-accent-700">Who it&apos;s for</h2>
          <p className="mb-0 mt-4 max-w-[48ch] text-[clamp(1.125rem,1.8vw,1.375rem)] font-semibold leading-[1.45]">{children}</p>
        </div>
        <SiteImage {...photo} ratio="aspect-[21/9]" sizes="(min-width: 768px) 50vw, 100vw" />
      </div>
    </section>
  );
}

/** "The problems we solve": four cards, each a problem in bold and a sentence on how it shows up. */
export function ProblemCards({ items, kicker }: { items: { t: string; d: string; icon: LucideIcon }[]; kicker?: string }) {
  return (
    <Section labelledBy="prob-h">
      {kicker && <Kicker>{kicker}</Kicker>}
      <H2 id="prob-h" className="max-w-[22ch]">The problems we solve</H2>
      <ul className="m-0 mt-[clamp(2.5rem,5vw,4rem)] grid list-none gap-4 p-0 md:grid-cols-2 lg:grid-cols-4">
        {items.map((p) => (
          <li key={p.t} className="card grid grid-cols-[44px_1fr] content-start gap-x-4 gap-y-2 p-5 md:grid-cols-1 md:gap-y-3 md:p-6">
            <span className="row-span-2 grid size-11 place-items-center rounded-control bg-accent md:row-span-1"><p.icon aria-hidden className="size-6 text-navy-900" /></span>
            <h3 className="m-0 text-[19px] leading-snug">{p.t}</h3>
            <p className="m-0 text-[15px] text-muted">{p.d}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** "What we do": the services as cards, two to a row. On phones the rows open and close. */
export function ServiceTable({ rows, title = "What we do", kicker, lead, id = "do-h" }:
  { rows: [string, string][]; title?: string; kicker?: string; lead?: string; id?: string }) {
  return (
    <Section labelledBy={id} tone="surface" ruled>
      {kicker && <Kicker>{kicker}</Kicker>}
      <H2 id={id} className="max-w-[24ch]">{title}</H2>
      {lead && <p className="mt-6 max-w-[60ch] text-lg text-muted">{lead}</p>}
      <div className="mt-[clamp(2rem,4vw,3rem)]"><FoldCards label={title} items={rows.map(([t, d]) => ({ t, d }))} /></div>
    </Section>
  );
}

/** "Featured offer": a fixed-scope offer with what the client gets and one button. */
export function FeaturedOffer({ id = "offer", title, facts = [], get, cta, note }:
  { id?: string; title: string; facts?: [string, string][]; get: string[]; cta: { label: string; href: string }; note?: string }) {
  return (
    <Section id={id} labelledBy={`${id}-h`} tone="navy" className="hero-glow sap-glow scroll-mt-20">
      <div className="grid gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div>
          <Kicker onNavy>Featured offer</Kicker>
          <H2 id={`${id}-h`} className="max-w-[18ch] text-on-navy">{title}</H2>
          {facts.length > 0 && (
            <dl className="m-0 mt-6 flex flex-wrap gap-x-8 gap-y-3">
              {facts.map(([k, v]) => <div key={k}><dt className="text-xs font-semibold uppercase tracking-[0.1em] text-accent">{k}</dt><dd className="m-0 mt-1 text-xl font-extrabold">{v}</dd></div>)}
            </dl>
          )}
          {note && <p className="mb-0 mt-6 max-w-[44ch] text-on-navy-muted">{note}</p>}
          <div className="mt-8"><Button href={cta.href} arrow data-track="cta_click">{cta.label}</Button></div>
        </div>
        <div className="card-navy p-[clamp(1.25rem,3vw,2rem)]">
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-accent">You get</span>
          <ul className="m-0 mt-3 flex list-none flex-col p-0">
            {get.map((g) => <li key={g} className="grid grid-cols-[26px_1fr] gap-2 border-t border-on-navy/20 py-3 text-[17px] font-semibold first:border-t-0"><Check aria-hidden className="mt-0.5 size-5 text-accent" />{g}</li>)}
          </ul>
        </div>
      </div>
    </Section>
  );
}

/** A short "How 2Klicks helps" or "AI in RE-FX" panel with one link. */
export function Callout({ id, kicker, title, children, link }: { id: string; kicker: string; title: string; children: ReactNode; link: { label: string; href: string } }) {
  return (
    <div className="card grid gap-x-[clamp(2rem,4vw,4rem)] gap-y-4 p-[clamp(1.25rem,3vw,2.25rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div><Kicker>{kicker}</Kicker><h2 id={id} className="m-0 text-[clamp(1.5rem,2.8vw,2.125rem)] leading-[1.12]">{title}</h2></div>
      <div className="flex flex-col items-start gap-4">
        <div className="max-w-[64ch] text-[17px] leading-relaxed">{children}</div>
        <Link href={link.href} className="flex min-h-11 items-center gap-2 font-extrabold no-underline">{link.label}<ArrowRight aria-hidden className="size-4.5" /></Link>
      </div>
    </div>
  );
}

const noteFor = (href: string) =>
  href.startsWith("/insights/") ? "Article" : href.startsWith("/case-studies/") ? "Case study" : href.startsWith("/2klicks/") ? "Our tool" : "Service";

/** Links to related pages, above the closing banner or the footer. `note` is the small line above each title. */
export function RelatedLinks({ items }: { items: { label: string; href: string; note?: string }[] }) {
  if (items.length === 0) return null;
  return (
    <Section labelledBy="rel-h" tone="surface" ruled className="!py-[clamp(2.5rem,5vw,4rem)]">
      <h2 id="rel-h" className="m-0 text-kicker font-semibold uppercase tracking-[0.1em] text-accent-700">Related</h2>
      <ul className="m-0 mt-5 grid list-none gap-4 p-0 md:grid-cols-3">
        {items.map((r) => (
          <li key={r.href} className="grid">
            <Link href={r.href} className="card lift flex items-center justify-between gap-4 p-5 no-underline hover:text-ink">
              <span className="min-w-0"><span className="block text-[13px] text-muted">{r.note ?? noteFor(r.href)}</span><strong className="mt-1 block text-lg leading-snug">{r.label}</strong></span>
              <ArrowRight aria-hidden className="size-5 flex-none text-accent-700" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Case-study cards for a practice page. */
export function CaseCards({ cases, id = "case-h", title = "Delivered" }: { cases: CaseStudy[]; id?: string; title?: string }) {
  return (
    <Section labelledBy={id}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div><Kicker>Case studies</Kicker><H2 id={id}>{title}</H2></div>
        <Link href="/case-studies/" className="flex min-h-11 items-center gap-2 font-extrabold no-underline">All case studies<ArrowRight aria-hidden className="size-4.5" /></Link>
      </div>
      <div className={`mt-[clamp(2.5rem,5vw,4rem)] grid gap-6 ${cases.length > 1 ? "lg:grid-cols-2" : "max-w-2xl"}`}>
        {cases.map((c) => <CaseStudyCard key={c.slug} sector={caseTagLine(c)} title={c.cardTitle} metric={c.metric} metricLabel={c.metricLabel} href={caseHref(c)} photo={c.photo} />)}
      </div>
    </Section>
  );
}

/** Service structured data for a practice page. */
export function ServiceJsonLd({ name, serviceType }: { name: string; serviceType: string }) {
  const data = {
    "@context": "https://schema.org", "@type": "Service", name, serviceType,
    provider: { "@id": ORG_ID },
    areaServed: ["US", "EU", "AE", "AU", "SG"],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(data) }} />;
}
