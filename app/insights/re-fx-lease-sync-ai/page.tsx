import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, CTABand, FAQAccordion, NumberedGrid } from "@/components/sections";
import { ArticleHero, articleJsonLd, articleOpenGraph, ArticleParts, ArticleRelated, ArticleSummary, DataTable, Figure, Part, type TableRow as Row } from "@/components/article";
import { images } from "@/lib/images";
import { articleFor } from "@/lib/insights";
import { offer } from "@/lib/offers";
import { isLive, isReady } from "@/lib/pages";
import { METADATA_BASE } from "@/lib/site";

/*
 * Article #5 (founder brief, Dec 2026; content decision D12). Drafted for the founder's sign-off from the brief's
 * "AI in RE-FX" and AI-for-SAP text only: no outside statistics. `ready: false` in lib/insights.ts until signed off.
 */

const HREF = "/insights/re-fx-lease-sync-ai/";
const REFX_ARTICLE = "/insights/re-fx-after-go-live/";
const article = articleFor(HREF);
const LEAD = "Lease agreements run to hundreds of pages, and over the years what is in RE-FX drifts away from what was signed. Here is how AI can read your lease documents, compare them with RE-FX and show your team only the differences.";

export const metadata: Metadata = {
  title: "Does RE-FX Match Your Signed Leases? AI Check",
  description: "How AI reads lease agreements and side letters, compares them with SAP RE-FX contracts and flags every mismatch with its clause, ready for review.",
  alternates: { canonical: HREF },
  openGraph: articleOpenGraph(article),
  // Stays out of search results until the article is signed off and marked ready (content decision D12).
  robots: { index: isReady(HREF), follow: true },
};

const jsonLd = articleJsonLd(article, { description: LEAD, image: images.articleLeaseSync, origin: METADATA_BASE });

const summary = [
  "Over the years, the contracts in SAP RE-FX drift away from the leases that were signed, and checking them by hand means reading documents contract by contract.",
  "AI can read the lease documents, including amendments and side letters, compare them with RE-FX and report every mismatch with the clause it came from.",
  "Your team reviews only the differences, a person approves every change, and corrections are loaded with 2Klicks.",
];

const compared: Row[] = [
  ["Terms and dates", "Lease start and end dates, as amended", "Contract term and dates"],
  ["Rent and payment conditions", "Rent, payment amounts and frequency", "Conditions"],
  ["Indexation", "How and when rent is adjusted", "Rent adjustment rules"],
  ["Business partners and their roles", "Landlord and the other parties", "Partners and their roles on the contract"],
  ["Renewal and notice options", "Renewal options and notice periods", "Options and notice rules"],
];

const steps = [
  { title: "Read", body: "The AI reads the lease documents, including amendments and side letters." },
  { title: "Compare", body: "It compares them with the RE-FX contract: terms and dates, rent and payment conditions, indexation, business partners and their roles, renewal and notice options." },
  { title: "Review", body: "Every mismatch is reported with the clause it came from. Your team reviews only the differences the AI finds." },
  { title: "Correct", body: "The correction is prepared for loading with 2Klicks. A person approves anything posted to SAP." },
];

const governance = [
  { title: "Your environment", body: "Runs in your tenancy or a dedicated environment." },
  { title: "Your data stays yours", body: "No training on your data." },
  { title: "Traceable", body: "Every answer logged and traceable." },
  { title: "A person decides", body: "A person approves anything posted to SAP." },
];

const faqs = [
  { q: "Which documents does the AI read?", a: "The lease agreements and the documents that change them: amendments and side letters." },
  { q: "Does the AI change RE-FX on its own?", a: "No. It reports each mismatch with the clause it came from and prepares the correction. A person approves anything posted to SAP, and the correction is loaded with 2Klicks." },
  { q: "Is our lease data used to train the AI?", a: "No. It runs in your tenancy or a dedicated environment, there is no training on your data, and every answer is logged and traceable." },
  { q: "How do we start?", a: "With a 1-day AI-for-SAP workshop on your processes and data, then a 4–6 week pilot of one use case on your data, with a baseline KPI agreed before we build." },
];

export default function LeaseSyncArticlePage() {
  if (!isLive(HREF)) notFound();
  const refxLive = isLive(REFX_ARTICLE);
  const related = [
    { label: "RE-FX after go-live: keeping lease data clean", href: REFX_ARTICLE },
    { label: "AI for SAP", href: "/ai/" },
    { label: "SAP RE-FX & Lease Accounting services", href: "/sap/re-fx/" },
  ].filter((r) => isLive(r.href));

  return (
    <>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Insights", href: "/insights/" }, { label: "Does RE-FX match your signed leases?", href: HREF }]} />

      <ArticleHero article={article} lead={LEAD} byline="the Texiri AI for SAP team" image={images.articleLeaseSync} />

      <ArticleSummary points={summary} />

      <ArticleParts>
      <Part id="drift" n="01" title="What was signed, and what is in RE-FX" body={<>
          <p>Lease agreements run to hundreds of pages. Over the years they are amended, side letters are agreed, and what is in RE-FX drifts away from what was signed.</p>
          <p>The RE-FX contract is what your lease accounting is calculated from. When it no longer matches the signed lease, the numbers built on it are wrong too.{refxLive && <> We described where that drift comes from in <Link href={REFX_ARTICLE}>RE-FX after go-live: keeping lease data clean</Link>.</>}</p>
          <p>Checking it today means manual, contract-by-contract checking of documents against SAP: open the lease, find the clause, open the contract, compare.</p>
        </>} />

      <Part id="compare" n="02" title="What the AI compares" body={<>
          <p>Our AI reads the lease documents, including amendments and side letters, and compares them with RE-FX field by field.</p>
        </>}>
        <Figure className="mt-[clamp(2rem,4vw,3rem)]" caption="What is compared between the signed lease and the RE-FX contract. The exact fields depend on your RE-FX configuration.">
          <DataTable caption="Lease document against RE-FX" head={["Compared", "In the lease", "In RE-FX"]} rows={compared} />
        </Figure>
      </Part>

      <Part id="review" n="03" title="From mismatch to correction" body={<>
          <p>The AI reports every mismatch with the clause it came from and prepares the correction for loading with <Link href="/2klicks/">2Klicks</Link>. Your team reviews only the differences the AI finds, and a person approves anything posted to SAP.</p>
        </>}>
        <NumberedGrid cols={4} items={steps} />
      </Part>

      <Part id="governance" n="04" title="Your data, your control" body={<>
          <p>Lease documents are sensitive, so the controls come first.</p>
        </>}>
        <NumberedGrid cols={4} items={governance} />
      </Part>

      <Part id="start" n="05" title="How to start" body={<>
          <p>Start with a 1-day AI-for-SAP workshop: we review your RE-FX, PS and FICO processes and data, and you leave with a ranked list of AI use cases, the data each one needs and a proposed pilot.</p>
          <p>Then a 4–6 week pilot of one use case on your data, with a baseline KPI agreed before we build. For lease-to-RE-FX synchronisation, the KPI is contracts verified per day, and mismatches found and fixed.</p>
          <p>Lease-to-RE-FX synchronisation is available now. See <Link href="/ai/">AI for SAP</Link> for the other use cases.</p>
        </>} />
      </ArticleParts>

      <FAQAccordion id="faq-h" title="Lease-to-RE-FX synchronisation questions" vertical="ai" faqs={faqs} />
      <ArticleRelated items={related} />

      <CTABand vertical="ai" title="Start with one day on your RE-FX processes and data." note="An AI lead reads every enquiry and replies personally." primary={offer("ai-workshop")} secondary={offer("refx-health-check")} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
