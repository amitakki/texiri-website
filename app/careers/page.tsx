import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Users } from "lucide-react";
import { Button, Kicker, H2 } from "@/components/ui";
import { PhotoSetGrid } from "@/components/PhotoSet";
import { getPhotos } from "@/lib/photos/store";
import { publishedRoles } from "@/lib/roles/ops";
import { getRoles } from "@/lib/roles/store";
import { Breadcrumbs } from "@/components/sections";
import { Track } from "@/components/visuals";
import { RoleList } from "@/components/RoleList";
import { shambhaviLogo } from "@/lib/images";
import { academy, hiringSteps, lifeAtTexiri } from "@/lib/company";

// The Shambhavi 108 and AI Community cards share one shape; only their colours and badge differ.
const card = "lift group relative isolate flex flex-col items-start gap-5 overflow-hidden rounded-[27px] p-[clamp(1.75rem,4vw,3rem)] text-navy-900 no-underline shadow-md hover:text-navy-900 hover:shadow-xl";
const pill = "rounded-pill inline-flex items-center gap-2 bg-white px-3.5 py-1.5 text-[13px] font-bold";
const heading = "m-0 text-[clamp(1.625rem,3vw,2.25rem)] leading-[1.08]";
const body = "m-0 max-w-[48ch] text-[17px] text-navy-900/80";
const cta = "rounded-pill mt-auto inline-flex min-h-13 items-center rounded-control gap-2.5 bg-navy-900 px-6 py-2.5 font-extrabold text-on-navy group-hover:bg-navy-700";

export const metadata: Metadata = {
  title: "Careers: SAP RE-FX, PS, FICO and Data Migration Jobs",
  description: "Become a RE-FX, PS, FICO or data migration specialist. Work on live client systems in Vijayapura or Navi Mumbai, grow through the Texiri Academy, and build the tools and AI agents we use on every project.",
  alternates: { canonical: "/careers/" },
};

export default async function CareersPage() {
  const [lifeSets, rolesDoc] = await Promise.all([getPhotos().then((p) => p.life), getRoles()]);
  const roles = publishedRoles(rolesDoc);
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

      {/* Roles are managed on /admin/?tab=jobs. With none published, RoleList says so and offers the general application. */}
      <section id="roles" aria-labelledby="roles-h" className="scroll-mt-20 border-t-2 border-ink pb-section pt-[clamp(3rem,6vw,5rem)]">
        <div className="container-content">
          <Kicker>Open roles</Kicker>
          <RoleList headingId="roles-h" roles={roles} teams={rolesDoc.teams} />
          {roles.length > 0 && <p className="mb-0 mt-6 text-muted">Don&apos;t see your role? <Link href="/careers/apply/" className="font-bold text-ink">Send a general application</Link> with your CV.</p>}
        </div>
      </section>

      <section id="academy" aria-labelledby="academy-h" className="surface-dark scroll-mt-20 bg-navy-900 py-section text-on-navy">
        <div className="container-content">
          <Kicker onNavy>Texiri Academy</Kicker>
          <H2 id="academy-h" className="max-w-[22ch] text-on-navy">A structured path from trainee to lead, in every practice.</H2>
          <p className="mb-0 mt-6 max-w-[60ch] text-lg text-on-navy-muted">Each practice has its own learning path, so you always know what the next level asks of you and how to get there.</p>
          <ul aria-label="Practice tracks" className="m-0 mt-8 flex list-none flex-wrap gap-2 p-0">
            {academy.tracks.map((t) => <li key={t} className="rounded-pill border border-accent px-4 py-2 text-[17px] font-bold">{t}</li>)}
          </ul>
          <div className="mt-[clamp(2.5rem,5vw,4rem)]"><Track label="Texiri Academy levels" rowFrom="lg" onNavy numbered items={academy.levels.map((l) => ({ label: l.t, note: l.d }))} /></div>
        </div>
      </section>

      {/* Two matching cards: Shambhavi 108 in Texiri orange with its logo, the AI Community in its own yellow. */}
      <section id="shambhavi-108" aria-label="Shambhavi 108 and the TEXIRI AI Community" className="scroll-mt-20 py-section">
        <div className="container-content grid gap-6 lg:grid-cols-2">
          <Link href="/careers/shambhavi-108/" data-track="cta_click" className={`${card} surface-bright bg-logo-fade`}>
            <span aria-hidden className="absolute -right-20 -top-24 -z-10 size-72 rounded-full bg-white/20" />
            <span aria-hidden className="absolute -bottom-28 left-[38%] -z-10 size-56 rounded-full bg-accent-700/15" />
            <Image {...shambhaviLogo} alt="Shambhavi 108" sizes="180px" className="-my-1 h-20 w-auto" />
            <span className={`${pill} text-accent-700`}><span aria-hidden className="size-2 rounded-full bg-accent" />Career restart programme</span>
            <h2 className={heading}>Took a career break? Restart in software.</h2>
            <p className={body}>Structured SAP training from Texiri, mostly online, and a path to a job when you finish.</p>
            <span className={cta}>Register for Shambhavi 108<ArrowRight aria-hidden className="size-4.5 flex-none" /></span>
          </Link>
          {/* Styled like the community's own pages (/ai-community/), so it reads as a separate brand. */}
          <Link href="/ai-community/" data-track="cta_click" data-vertical="community" className={`${card} bg-com`}>
            <span aria-hidden className="absolute -right-20 -top-24 -z-10 size-72 rounded-full bg-com-tint-strong/70" />
            <span aria-hidden className="absolute -bottom-28 left-[38%] -z-10 size-56 rounded-full bg-com-orange/35" />
            <span aria-hidden className="grid size-18 place-items-center rounded-full bg-navy-900"><Users className="size-9 text-com" /></span>
            <span className={`${pill} text-com-ink`}><span aria-hidden className="size-2 rounded-full bg-com-orange" />TEXIRI AI Community</span>
            <h2 className={heading}>Learn AI. Build with AI. <span className="text-com-blue">Grow together.</span></h2>
            <p className={body}>Sessions, workshops and projects for anyone curious about AI. It started in Vijayapura.</p>
            <span className={cta}>Join the community<ArrowRight aria-hidden className="size-4.5" /></span>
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
          <div className="mt-[clamp(2rem,4vw,3rem)]"><PhotoSetGrid sets={lifeSets} label="Photos from life at Texiri" /></div>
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
