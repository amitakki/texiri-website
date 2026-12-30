import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { H2, Kicker, Section, SiteImage } from "@/components/ui";
import { Breadcrumbs, CTABand, TestimonialCard } from "@/components/sections";
import { ProofStats } from "@/components/article";
import { caseBySlug, caseHref, caseStudies, caseTagLine, listedCaseStudies } from "@/lib/case-studies";
import { testimonials } from "@/lib/company";
import { EXPERT_HREF } from "@/lib/site";

// Only the case studies in lib/case-studies.ts exist; anything else is a real 404.
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = caseBySlug((await params).slug);
  if (!c) return {};
  // Unlisted cases stay reachable at their URL but are kept out of search results (content decision D11).
  return { title: `Case Study: ${c.cardTitle}`, description: c.summary, alternates: { canonical: caseHref(c) }, ...(c.listed ? {} : { robots: { index: false, follow: true } }) };
}

/**
 * The case-study template from the founder brief (Dec 2026): outcome headline, snapshot, challenge, what we did,
 * results, quote, and a call to action matched to the module.
 */
export default async function CaseStudyPage({ params }: Props) {
  const c = caseBySlug((await params).slug);
  if (!c) notFound();
  const others = listedCaseStudies.filter((o) => o.slug !== c.slug);

  return (
    <>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Case studies", href: "/case-studies/" }, { label: c.cardTitle, href: caseHref(c) }]} />
      <section aria-labelledby="hero-h" className="pb-[clamp(2.5rem,5vw,4rem)] pt-[clamp(2.5rem,6vw,5.5rem)]">
        <div className="hero-enter container-content">
          <Kicker>Case study · {caseTagLine(c)}</Kicker>
          <h1 id="hero-h" className="m-0 -ml-[0.04em] max-w-[26ch] text-[clamp(2rem,4.4vw,3.5rem)] font-extrabold leading-[1.06] tracking-[-0.018em]">{c.headline}</h1>
          <div className="mt-8 grid items-end gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-6 lg:grid-cols-2">
            <p className="m-0 max-w-[52ch] text-lead text-muted">{c.summary}</p>
            <div className="flex flex-wrap items-baseline gap-3 rounded-card bg-surface p-5">
              <span data-count className="text-[48px] font-extrabold leading-none">{c.metric}</span>
              <span className="text-[15px] text-muted">{c.metricLabel}</span>
            </div>
          </div>
        </div>
        {c.photo && <div className="hero-enter-late container-content mt-[clamp(2rem,4vw,3rem)]"><SiteImage {...c.photo} ratio="aspect-video md:aspect-[3/1]" sizes="(min-width: 1280px) 1184px, 100vw" priority /></div>}
      </section>

      <section aria-labelledby="snap-h" className="pb-[clamp(2.5rem,5vw,4rem)]">
        <div className="container-content">
          <div className="card p-[clamp(1.25rem,3vw,2rem)]">
            <h2 id="snap-h" className="m-0 text-kicker font-semibold uppercase tracking-[0.1em] text-accent-700">Snapshot</h2>
            <dl className="m-0 mt-4 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {c.snapshot.map(([k, v]) => <div key={k} className="border-t border-rule py-3"><dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{k}</dt><dd className="m-0 mt-1 font-bold">{v}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>

      <Section labelledBy="ch-h" ruled>
        <div className="grid gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div><H2 id="ch-h">The challenge</H2></div>
          <div className="flex max-w-[64ch] flex-col gap-4 text-[17px] leading-relaxed">
            {c.challenge.map((p) => <p key={p} className="m-0">{p}</p>)}
          </div>
        </div>
        {c.challengeAreas && (
          <ul className="m-0 mt-[clamp(2rem,4vw,3rem)] grid list-none gap-4 p-0 md:grid-cols-2 lg:grid-cols-4">
            {c.challengeAreas.map((a) => <li key={a.t} className="card p-5"><h3 className="m-0 text-[19px]">{a.t}</h3><p className="m-0 mt-2 text-[15px] text-muted">{a.d}</p></li>)}
          </ul>
        )}
      </Section>

      <Section labelledBy="did-h" tone="surface">
        <div className="grid gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div><H2 id="did-h">What we did</H2></div>
          <ol className="m-0 list-none border-t-2 border-ink p-0">
            {c.whatWeDid.map((w, i) => <li key={w} className="grid grid-cols-[36px_1fr] gap-3 border-b border-hairline py-3.5 text-[17px]"><span className="text-sm font-extrabold text-accent-700">{String(i + 1).padStart(2, "0")}</span>{w}</li>)}
          </ol>
        </div>
      </Section>

      <Section labelledBy="res-h" tone="navy">
        <H2 id="res-h" className="text-on-navy">Results</H2>
        {c.numbers && <div className="text-ink"><ProofStats items={c.numbers} /></div>}
        <ul className="m-0 mt-[clamp(2rem,4vw,3rem)] grid list-none gap-x-8 p-0 md:grid-cols-2">
          {c.results.map((r) => (
            <li key={r.t} className="grid grid-cols-[28px_1fr] gap-3 border-t-2 border-on-navy/25 py-5">
              <Check aria-hidden className="mt-0.5 size-5.5 text-accent" />
              <div><h3 className="m-0 text-[19px] text-on-navy">{r.t}</h3><p className="m-0 mt-1 text-[15px] text-on-navy-muted">{r.d}</p></div>
            </li>
          ))}
        </ul>
      </Section>

      {c.testimonial && (
        <section aria-labelledby="quote-h" className="py-section">
          <div className="container-content max-w-[60rem]">
            <h2 id="quote-h" className="mb-4 mt-0 text-kicker font-semibold uppercase tracking-[0.1em] text-accent-700">What the client said</h2>
            <TestimonialCard {...testimonials[c.testimonial]} />
          </div>
        </section>
      )}

      {(c.related.length > 0 || (c.listed && others.length > 0)) && (
        <Section labelledBy="rel-h" ruled>
          <h2 id="rel-h" className="m-0 text-kicker font-semibold uppercase tracking-[0.1em] text-accent-700">Related</h2>
          <ul className="mt-6 grid list-none gap-x-8 p-0 md:grid-cols-2 lg:grid-cols-3">
            {c.related.map((s) => <li key={s.href} className="border-t border-hairline py-4"><Link href={s.href} className="font-extrabold">{s.label} →</Link></li>)}
            {c.listed && others.map((o) => <li key={o.slug} className="border-t border-hairline py-4"><Link href={caseHref(o)} className="font-extrabold">Case study: {o.cardTitle} →</Link></li>)}
          </ul>
        </Section>
      )}

      {/* "Talk to an SAP expert" stays the primary button (content decision D20); the module offer sits beside it. */}
      <CTABand title={c.cta.title} note="A senior SAP consultant reads every enquiry and replies personally." primary={{ label: "Talk to an SAP expert", href: EXPERT_HREF }} secondary={c.cta.offer} />
    </>
  );
}
