import type { Metadata } from "next";
import Link from "next/link";
import { Check, Users } from "lucide-react";
import { Button, Kicker, H2 } from "@/components/ui";
import { PhotoGrid } from "@/components/PhotoGrid";
import { lifePhotos } from "@/lib/gallery";
import { Breadcrumbs } from "@/components/sections";
import { Track } from "@/components/visuals";
import { RoleList } from "@/components/RoleList";
import { Shambhavi108 } from "@/components/Shambhavi108";
import { academy, CAREERS_EMAIL, hiringSteps, lifeAtTexiri } from "@/lib/company";

export const metadata: Metadata = {
  title: "Careers: SAP RE-FX, PS, FICO and Data Migration Jobs",
  description: "Become a RE-FX, PS, FICO or data migration specialist. Work on live client systems in Vijayapura or Navi Mumbai, grow through the Texiri Academy, and build the tools and AI agents we use on every project.",
  alternates: { canonical: "/careers/" },
};

export default function CareersPage() {
  return (
    <>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Careers", href: "/careers/" }]} />
      <section aria-labelledby="hero-h" className="pb-[clamp(3.5rem,7vw,6rem)] pt-[clamp(2.5rem,6vw,5.5rem)]">
        <div className="hero-enter container-content">
          <Kicker>Careers</Kicker>
          <h1 id="hero-h" className="m-0 -ml-[0.04em] max-w-[22ch] text-display">Become a RE-FX, PS, FICO or Data Migration specialist.</h1>
          <div className="mt-8 grid items-end gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-6 lg:grid-cols-2">
            <p className="m-0 max-w-[52ch] text-lead text-muted">Work on live client systems in Vijayapura or Navi Mumbai, learn from consultants with 22+ years in SAP, and build the tools and AI agents we use on every project.</p>
            <div className="flex flex-wrap gap-3"><Button href="#roles">Open roles</Button><Button href="#academy" variant="secondary">Texiri Academy</Button></div>
          </div>
        </div>
      </section>

      {/* Evergreen roles are always listed (founder brief, Dec 2026): the page never says "no roles". */}
      <section id="roles" aria-labelledby="roles-h" className="scroll-mt-20 border-t-2 border-ink pb-section pt-[clamp(3rem,6vw,5rem)]">
        <div className="container-content">
          <Kicker>Open roles</Kicker>
          <RoleList headingId="roles-h" />
          <p className="mb-0 mt-6 text-muted">Don&apos;t see your role? Send your CV to <a href={`mailto:${CAREERS_EMAIL}?subject=General%20application`} className="font-bold text-ink">{CAREERS_EMAIL}</a></p>
        </div>
      </section>

      <section id="academy" aria-labelledby="academy-h" className="surface-dark scroll-mt-20 bg-navy-900 py-section text-on-navy">
        <div className="container-content">
          <Kicker onNavy>Texiri Academy</Kicker>
          <H2 id="academy-h" className="max-w-[22ch] text-on-navy">A structured path from trainee to lead, in every practice.</H2>
          <p className="mb-0 mt-6 max-w-[60ch] text-lg text-on-navy-muted">Each practice has its own learning path, so you always know what the next level asks of you and how to get there.</p>
          <ul aria-label="Practice tracks" className="m-0 mt-8 flex list-none flex-wrap gap-2 p-0">
            {academy.tracks.map((t) => <li key={t} className="border-2 border-accent px-4 py-2 text-[17px] font-bold">{t}</li>)}
          </ul>
          <div className="mt-[clamp(2.5rem,5vw,4rem)]"><Track label="Texiri Academy levels" rowFrom="lg" onNavy numbered items={academy.levels.map((l) => ({ label: l.t, note: l.d }))} /></div>
        </div>
      </section>

      <Shambhavi108 />

      <section aria-labelledby="com-h" className="py-section">
        <div className="container-content">
          <Link href="/ai-community/" data-track="cta_click" data-vertical="community" className="lift rounded-com grid items-center gap-x-8 gap-y-4 bg-com-bg p-[clamp(1.5rem,4vw,3rem)] no-underline md:grid-cols-[auto_1fr_auto]">
            <Users aria-hidden className="size-10 text-com-ink" />
            <div>
              <h2 id="com-h" className="m-0 text-[clamp(1.5rem,2.8vw,2.125rem)]">TEXIRI AI Community</h2>
              <p className="m-0 mt-2 max-w-[56ch] text-muted">Sessions, workshops and projects for anyone curious about AI. It started in Vijayapura.</p>
            </div>
            <span className="font-extrabold">Join the community →</span>
          </Link>
        </div>
      </section>

      <section id="life" aria-labelledby="life-h" className="scroll-mt-20 border-t-2 border-rule py-section">
        <div className="container-content">
          <Kicker>Life at Texiri</Kicker><H2 id="life-h" className="max-w-[18ch]">Why people join, and why they stay</H2>
          <ul className="m-0 mt-[clamp(2.5rem,5vw,4rem)] grid list-none gap-x-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {lifeAtTexiri.map((l) => (
              <li key={l.t} className="grid grid-cols-[28px_1fr] gap-3 border-t-2 border-ink py-6">
                <Check aria-hidden className="mt-0.5 size-5.5 text-accent-700" />
                <div><h3 className="mb-1 mt-0 text-[19px]">{l.t}</h3><p className="m-0 text-[15px] text-muted">{l.d}</p></div>
              </li>
            ))}
          </ul>
          <div className="mt-[clamp(2rem,4vw,3rem)]"><PhotoGrid photos={lifePhotos} label="Photos from life at Texiri" /></div>
        </div>
      </section>

      <section aria-labelledby="proc-h" className="surface-dark bg-navy-900 py-[clamp(3.5rem,7vw,6rem)] text-on-navy">
        <div className="container-content">
          <Kicker onNavy>How we hire</Kicker>
          <H2 id="proc-h" className="text-on-navy">Four steps, no surprises</H2>
          <div className="mt-[clamp(2.5rem,5vw,4rem)]"><Track label="Hiring process: four steps" rowFrom="lg" onNavy numbered items={hiringSteps.map((s) => ({ label: s.title, note: s.body }))} /></div>
        </div>
      </section>
    </>
  );
}
