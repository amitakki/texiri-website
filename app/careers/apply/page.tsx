import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/sections";
import { H2, Kicker } from "@/components/ui";
import { JobApplicationForm } from "@/components/JobApplicationForm";
import { CAREERS_EMAIL } from "@/lib/company";

export const metadata: Metadata = {
  title: "General Application: Send Your CV",
  description: "Don't see your role at Texiri Solutions? Send a general application with your CV, and we'll get in touch when a role opens that fits.",
  alternates: { canonical: "/careers/apply/" },
};

export default function GeneralApplicationPage() {
  return (
    <>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Careers", href: "/careers/" }, { label: "General application", href: "/careers/apply/" }]} />
      <section aria-labelledby="hero-h" className="pb-[clamp(2.5rem,5vw,4rem)] pt-[clamp(2.5rem,6vw,5.5rem)]">
        <div className="hero-enter container-content">
          <Kicker>Careers</Kicker>
          <h1 id="hero-h" className="m-0 -ml-[0.04em] max-w-[22ch] text-display">Don&apos;t see your role? Send us your CV.</h1>
          <p className="mb-0 mt-6 max-w-[60ch] text-lead text-muted">We&apos;re always glad to hear from RE-FX, PS, FICO and data migration specialists, ABAP developers and AI engineers. Tell us about yourself and we&apos;ll get in touch when a role opens that fits. You can also <Link href="/careers/#roles" className="font-bold text-ink">browse the open roles</Link>.</p>
        </div>
      </section>
      <section id="apply" aria-labelledby="apply-h" className="scroll-mt-20 border-t border-hairline bg-surface py-section">
        <div className="mx-auto max-w-[880px] px-[clamp(1.25rem,4vw,3rem)]">
          <Kicker>General application</Kicker>
          <H2 id="apply-h">Tell us about yourself</H2>
          <p className="mb-0 mt-4 max-w-[56ch] text-muted">About five minutes. Have your CV ready as a PDF or Word file (up to 4 MB).</p>
          <JobApplicationForm role={null} />
          <p className="mb-0 mt-8 text-[15px] text-muted">Trouble with the form? Email your CV to <a href={`mailto:${CAREERS_EMAIL}?subject=General%20application`} className="font-bold text-ink">{CAREERS_EMAIL}</a>.</p>
        </div>
      </section>
    </>
  );
}
