import type { Metadata } from "next";
import { PageJsonLd } from "@/components/PageJsonLd";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteImage } from "@/components/ui";
import { CTABand, Hero } from "@/components/sections";
import { articles, formatDate } from "@/lib/insights";
import { isLive, isReady } from "@/lib/pages";
import { EXPERT_HREF } from "@/lib/site";

const HREF = "/insights/";

export const metadata: Metadata = {
  title: "SAP Insights: RE-FX, ECC 2027 & Data",
  description: "Notes from the Texiri team on SAP RE-FX and IFRS 16, Project Systems, Finance, data migration and AI for SAP, including the 2027 ECC deadline.",
  alternates: { canonical: HREF },
  robots: { index: isReady(HREF), follow: true },
};

export default function InsightsPage() {
  if (!isLive(HREF)) notFound();
  const live = articles.filter((a) => isLive(a.href));

  return (
    <>
      <PageJsonLd type="CollectionPage" name={metadata.title as string} description={metadata.description as string} path={"/insights/"} />
      <Hero tone="navy" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Insights", href: HREF }]} kicker="Insights" title="Latest thinking" lead="Notes on SAP RE-FX and IFRS 16, Project Systems, Finance, data migration and AI for SAP from the Texiri team." />
      <section aria-label="All articles" className="container-content py-section">
        <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-2 lg:grid-cols-3">
          {live.map((a) => (
            <li key={a.href} className="grid">
              <Link href={a.href} className="card lift flex flex-col gap-3 p-3 pb-6 no-underline hover:text-ink">
                <SiteImage {...a.image} alt="" sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" />
                <span className="mt-1 px-3 text-xs font-semibold uppercase tracking-[0.1em] text-accent-700">{a.category}</span>
                <h2 className="m-0 px-3 text-xl leading-tight">{a.title}</h2>
                <p className="m-0 flex-1 px-3 text-[15px] text-muted">{a.excerpt}</p>
                <span className="px-3 text-sm text-muted"><time dateTime={a.published}>{formatDate(a.published)}</time> · {a.readTime}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CTABand
        title="Tell us what you're working on."
        note="A senior consultant reads every enquiry and replies personally."
        primary={{ label: "Talk to an SAP expert", href: EXPERT_HREF }}
        secondary={{ label: "See AI for SAP", href: "/ai/" }}
      />
    </>
  );
}
