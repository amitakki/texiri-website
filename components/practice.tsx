import Link from "next/link";
import { ArrowRight, Check, Linkedin, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Button, H2, Kicker, Section, SiteImage } from "./ui";
import { CaseStudyCard } from "./sections";
import { caseHref, caseTagLine, type CaseStudy } from "@/lib/case-studies";
import type { Leader } from "@/lib/company";
import { getPhotos } from "@/lib/photos/store";

/*
 * Building blocks shared by the practice pages (RE-FX, Project Systems, FICO, Support, Migration), written to the
 * founder's specialist-repositioning brief (Dec 2026): who it's for, the problems we solve, what we do, the featured
 * offer, case studies and the practice lead.
 */

/** "Who it's for": one line naming the buyer. */
export function WhoFor({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="who-h" className="border-y-2 border-rule">
      <div className="container-content grid gap-x-8 gap-y-2 py-[clamp(1.75rem,3.5vw,2.5rem)] md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] md:items-baseline">
        <h2 id="who-h" className="m-0 text-kicker font-semibold uppercase tracking-[0.1em] text-accent-700">Who it&apos;s for</h2>
        <p className="m-0 max-w-[64ch] text-lg font-semibold leading-[1.45]">{children}</p>
      </div>
    </section>
  );
}

/** "The problems we solve": four cards, each a problem in bold and a sentence on how it shows up. */
export function ProblemCards({ items, kicker }: { items: { t: string; d: string }[]; kicker?: string }) {
  return (
    <Section labelledBy="prob-h">
      {kicker && <Kicker>{kicker}</Kicker>}
      <H2 id="prob-h" className="max-w-[22ch]">The problems we solve</H2>
      <ul className="m-0 mt-[clamp(2.5rem,5vw,4rem)] grid list-none gap-4 p-0 md:grid-cols-2 lg:grid-cols-4">
        {items.map((p) => (
          <li key={p.t} className="flex flex-col gap-3 border-t-4 border-accent bg-surface p-6">
            <TriangleAlert aria-hidden className="size-6 text-accent-700" />
            <h3 className="m-0 text-[19px] leading-snug">{p.t}</h3>
            <p className="m-0 text-[15px] text-muted">{p.d}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** "What we do": a two-column table of services. Below md each row stacks, as on the 2Klicks comparison table. */
export function ServiceTable({ rows, title = "What we do", kicker, lead, id = "do-h", firstColumn = "Service" }:
  { rows: [string, string][]; title?: string; kicker?: string; lead?: string; id?: string; firstColumn?: string }) {
  return (
    <Section labelledBy={id} tone="surface" ruled>
      {kicker && <Kicker>{kicker}</Kicker>}
      <H2 id={id} className="max-w-[24ch]">{title}</H2>
      {lead && <p className="mt-6 max-w-[60ch] text-lg text-muted">{lead}</p>}
      <table className="mt-[clamp(2rem,4vw,3rem)] w-full border-collapse text-[16px] max-md:block [&_tbody]:max-md:block [&_td]:max-md:block [&_th]:max-md:block [&_tr]:max-md:block">
        <thead className="max-md:hidden">
          <tr className="border-b-2 border-ink text-left text-xs uppercase tracking-[0.08em] text-muted">
            <th scope="col" className="w-[32%] py-3 pr-6">{firstColumn}</th>
            <th scope="col" className="py-3">What it covers</th>
          </tr>
        </thead>
        <tbody className="max-md:border-t-2 max-md:border-ink">
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b border-rule max-md:py-4">
              <th scope="row" className="py-4 pr-6 text-left align-top text-[17px] font-extrabold max-md:pb-1 max-md:pt-0">{k}</th>
              <td className="py-4 text-muted max-md:py-0">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

/** "Featured offer": a fixed-scope offer with what the client gets and one button. */
export function FeaturedOffer({ id = "offer", title, facts = [], get, cta, note }:
  { id?: string; title: string; facts?: [string, string][]; get: string[]; cta: { label: string; href: string }; note?: string }) {
  return (
    <Section id={id} labelledBy={`${id}-h`} tone="navy" className="scroll-mt-20">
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
        <div className="border-t-4 border-accent bg-navy-800 p-[clamp(1.25rem,3vw,2rem)]">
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
    <div className="grid gap-x-[clamp(2rem,4vw,4rem)] gap-y-4 border-t-2 border-ink pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div><Kicker>{kicker}</Kicker><h2 id={id} className="m-0 text-[clamp(1.5rem,2.8vw,2.125rem)] leading-[1.12]">{title}</h2></div>
      <div className="flex flex-col items-start gap-4">
        <div className="max-w-[64ch] text-[17px] leading-relaxed">{children}</div>
        <Link href={link.href} className="flex min-h-11 items-center gap-2 font-extrabold no-underline">{link.label}<ArrowRight aria-hidden className="size-4.5" /></Link>
      </div>
    </div>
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
        {cases.map((c) => <CaseStudyCard key={c.slug} sector={caseTagLine(c)} title={c.cardTitle} metric={c.metric} metricLabel={c.metricLabel} href={caseHref(c)} />)}
      </div>
    </Section>
  );
}

/** Practice lead: photo, name, title, a two-line bio and LinkedIn. */
export async function PracticeLead({ leader, bio }: { leader: Leader; bio: string }) {
  const photos = await getPhotos();
  return (
    <Section labelledBy="lead-h" tone="surface" ruled>
      <div className="grid items-center gap-x-[clamp(2rem,4vw,4rem)] gap-y-6 sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)]">
        <div className="w-full max-w-[200px]"><SiteImage {...photos[leader.image]} ratio="aspect-[4/5]" sizes="200px" /></div>
        <div className="flex flex-col items-start gap-3">
          <Kicker>Practice lead</Kicker>
          <h2 id="lead-h" className="m-0 text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.05]">{leader.name}</h2>
          <span className="text-[15px] font-semibold text-muted">{leader.role}</span>
          <p className="m-0 max-w-[60ch] text-[17px] leading-relaxed">{bio}</p>
          <div className="flex flex-wrap gap-x-6">
            {leader.linkedin && <a href={leader.linkedin} target="_blank" rel="noopener" data-track="outbound_linkedin_leader" className="flex min-h-11 items-center gap-2 font-extrabold no-underline"><Linkedin aria-hidden className="size-4.5" />LinkedIn<span className="sr-only">: {leader.name} (opens in a new tab)</span></a>}
            <Link href="/about/#leadership" className="flex min-h-11 items-center gap-2 font-extrabold no-underline">Full bio<span className="sr-only">: {leader.name}</span> →</Link>
          </div>
        </div>
      </div>
    </Section>
  );
}

/** Service structured data for a practice page. */
export function ServiceJsonLd({ name, serviceType }: { name: string; serviceType: string }) {
  const data = {
    "@context": "https://schema.org", "@type": "Service", name, serviceType,
    provider: { "@type": "Organization", name: "Texiri Solutions" },
    areaServed: ["US", "EU", "AE", "AU", "SG"],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
