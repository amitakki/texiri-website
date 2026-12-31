import type { Metadata } from "next";
import { PageJsonLd } from "@/components/PageJsonLd";
import { notFound } from "next/navigation";
import { clip, DESCRIPTION_MAX } from "@/lib/seo";
import { Check } from "lucide-react";
import { H2, Section, SiteImage } from "@/components/ui";
import { CTABand, Hero, TestimonialCard } from "@/components/sections";
import { ProofStats } from "@/components/article";
import { RelatedLinks } from "@/components/practice";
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
  return { title: c.seoTitle, description: clip(c.summary, DESCRIPTION_MAX), alternates: { canonical: caseHref(c) }, ...(c.listed ? {} : { robots: { index: false, follow: true } }) };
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
      <PageJsonLd name={c.seoTitle} description={c.summary} path={caseHref(c)} />
      <Hero
        tone="navy"
        long
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Case studies", href: "/case-studies/" }, { label: c.cardTitle, href: caseHref(c) }]}
        kicker={<>Case study · {caseTagLine(c)}</>}
        title={c.headline}
        lead={c.summary}
        aside={
          <div className="card-navy p-3">
            {c.photo && <SiteImage {...c.photo} ratio="aspect-[16/10]" sizes="(min-width: 1024px) 45vw, 100vw" priority />}
            <p className="m-0 flex flex-wrap items-baseline gap-x-3 gap-y-1 px-3 py-4">
              <span className="text-[44px] font-extrabold leading-none text-accent">{c.metric}</span>
              <span className="text-[15px] text-on-navy-muted">{c.metricLabel}</span>
            </p>
          </div>
        }
      />

      <section aria-labelledby="snap-h" className="py-[clamp(2.5rem,5vw,4rem)]">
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
          <ol className="card m-0 list-none px-[clamp(1.25rem,2.5vw,1.75rem)] py-2">
            {c.whatWeDid.map((w, i) => <li key={w} className="grid grid-cols-[36px_1fr] gap-3 border-b border-hairline py-3.5 last:border-b-0 text-[17px]"><span className="text-sm font-extrabold text-accent-700">{String(i + 1).padStart(2, "0")}</span>{w}</li>)}
          </ol>
        </div>
      </Section>

      <Section labelledBy="res-h" tone="navy">
        <H2 id="res-h" className="text-on-navy">Results</H2>
        {c.numbers && <div className="text-ink"><ProofStats items={c.numbers} /></div>}
        <ul className="m-0 mt-[clamp(2rem,4vw,3rem)] grid list-none gap-4 p-0 md:grid-cols-2">
          {c.results.map((r) => (
            <li key={r.t} className="grid grid-cols-[28px_1fr] gap-3 card-navy p-5">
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

      <RelatedLinks items={[...c.related, ...(c.listed ? others.map((o) => ({ label: o.cardTitle, href: caseHref(o) })) : [])]} />

      {/* "Talk to an SAP expert" stays the primary button (content decision D20); the module offer sits beside it. */}
      <CTABand title={c.cta.title} note="A senior SAP consultant reads every enquiry and replies personally." primary={{ label: "Talk to an SAP expert", href: EXPERT_HREF }} secondary={c.cta.offer} />
    </>
  );
}
