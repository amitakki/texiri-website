import Image from "next/image";
import { ArrowRight, BriefcaseBusiness, CalendarClock, Check, GraduationCap, Handshake, Laptop, RotateCcw, Target, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { H2, Kicker } from "@/components/ui";
import { shambhavi108 } from "@/lib/company";
import { shambhaviLogo } from "@/lib/images";

const milestones = ["Work", "Career break", "SAP training", "A path to a job"];

/** A career line that dips and breaks, then picks up again and climbs. Drawn once as the page opens. */
function RestartPath() {
  return (
    <div>
      <svg aria-hidden viewBox="0 0 400 130" className="block w-full fill-none stroke-navy-900" strokeWidth="4" strokeLinecap="round">
        <path d="M8 44C40 42 80 48 112 82" pathLength={1} className="com-draw" />
        <path d="M124 94C136 106 164 108 180 102" strokeDasharray="1 11" className="com-pop" style={{ animationDelay: "500ms" }} />
        <path d="M194 98C250 88 300 62 380 14" pathLength={1} className="com-draw stroke-accent" strokeWidth="6" style={{ animationDelay: "800ms" }} />
        <path d="M362 12L382 12L375 31" pathLength={1} className="com-draw stroke-accent" strokeWidth="6" strokeLinejoin="round" style={{ animationDelay: "1400ms" }} />
        <circle cx="50" cy="46" r="8" className="fill-navy-900" />
        <circle cx="150" cy="105" r="8" className="fill-card" />
        <circle cx="250" cy="84" r="9" className="fill-accent" />
        <circle cx="346" cy="35" r="9" className="fill-accent" />
      </svg>
      <ol aria-label="How a career restarts" className="m-0 mt-3 grid list-none grid-cols-4 gap-1 p-0 text-center text-[13px] font-bold leading-tight sm:text-[15px]">
        {milestones.map((m) => <li key={m}>{m}</li>)}
      </ol>
    </div>
  );
}

/** Hero of /careers/shambhavi-108/. Careers links here with a card instead (app/careers/page.tsx). */
export function Shambhavi108({ breadcrumbs }: { breadcrumbs: ReactNode }) {
  return (
    <section id="shambhavi-108" aria-labelledby="s108-h" className="surface-bright scroll-mt-20 overflow-hidden bg-com text-navy-900">
      {breadcrumbs}
      <div className="container-content grid items-center gap-x-[clamp(2rem,4vw,4rem)] gap-y-12 pb-[clamp(3rem,6vw,5.5rem)] pt-[clamp(2rem,4vw,3.5rem)] lg:grid-cols-[1.15fr_1fr]">
        <div className="hero-enter">
          <span className="rounded-pill mb-6 inline-flex items-center gap-2 bg-navy-900 px-3.5 py-1.5 text-[13px] font-bold text-on-navy"><span aria-hidden className="size-2 rounded-full bg-accent" />Career restart programme</span>
          <h1 id="s108-h" className="m-0 -ml-[0.04em] text-[clamp(3.25rem,7.6vw,6.5rem)] leading-[0.9] tracking-[-0.04em]">Shambhavi 108</h1>
          <p className="mb-0 mt-7 max-w-[40ch] text-[clamp(1.125rem,1.8vw,1.5rem)] font-semibold leading-snug">{shambhavi108.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#register" className="inline-flex min-h-13 items-center gap-2.5 rounded-control bg-navy-900 px-6 py-2.5 font-extrabold text-on-navy no-underline hover:bg-navy-700 hover:text-on-navy">Register for Shambhavi 108<ArrowRight aria-hidden className="size-4.5 flex-none" /></a>
            <a href="#programme" className="inline-flex min-h-13 items-center rounded-control border-2 border-navy-900 px-6 py-2.5 font-extrabold text-navy-900 no-underline hover:bg-navy-900/10 hover:text-navy-900">How it works</a>
          </div>
        </div>
        <div className="hero-enter-late min-w-0">
          <div className="rounded-[28px] bg-card p-[clamp(1.25rem,3vw,2.5rem)] shadow-card-hover">
            <Image {...shambhaviLogo} alt="Shambhavi 108 logo" priority sizes="(min-width: 1024px) 22rem, 70vw" className="mx-auto mb-6 h-auto w-4/5 max-w-[20rem]" />
            <RestartPath />
          </div>
        </div>
      </div>
    </section>
  );
}

const disc = "grid place-items-center rounded-full";
/** One tile per block in lib/company.ts, in the same order. The drawings are decorative. */
const tiles: { tile: string; art: ReactNode }[] = [
  { tile: "bg-accent-gold", art: (
    <>
      <span className={`${disc} size-24 bg-navy-900 text-accent-gold`}><UserRound className="size-11" /></span>
      <span className={`${disc} -ml-4 mt-12 size-14 bg-card text-navy-900 shadow-card`}><RotateCcw className="size-6" /></span>
      <span className={`${disc} -ml-2 mb-14 size-12 bg-accent text-navy-900`}><GraduationCap className="size-6" /></span>
    </>
  ) },
  { tile: "surface-dark bg-navy-900 text-on-navy", art: (
    <span className="grid w-full gap-2.5">
      {[Target, CalendarClock, Laptop].map((Icon, i) => (
        <span key={i} className="flex items-center gap-3 rounded-control bg-navy-800 px-3.5 py-2.5"><Icon className="size-5 flex-none text-accent" /><span className="h-2 rounded-full bg-on-navy/25" style={{ width: `${[70, 52, 38][i]}%` }} /><Check className="ml-auto size-5 flex-none text-accent" /></span>
      ))}
    </span>
  ) },
  { tile: "bg-accent", art: (
    <>
      <span className={`${disc} size-24 bg-card text-navy-900 shadow-card`}><Handshake className="size-11" /></span>
      <span className="w-10 border-t-2 border-dashed border-navy-900" />
      <span className={`${disc} size-16 bg-navy-900 text-accent`}><BriefcaseBusiness className="size-7" /></span>
    </>
  ) },
];

export function ShambhaviProgramme() {
  return (
    <section id="programme" aria-labelledby="programme-h" className="scroll-mt-20 pb-section">
      <div className="container-content">
        <Kicker>The programme</Kicker>
        <H2 id="programme-h">How it works</H2>
        <ul className="m-0 mt-[clamp(2rem,4vw,3.5rem)] grid list-none gap-4 p-0 md:grid-cols-3">
          {shambhavi108.blocks.map(([t, d], i) => (
            <li key={t} className={`flex flex-col gap-6 rounded-[24px] p-[clamp(1.25rem,2.5vw,2rem)] ${tiles[i].tile}`}>
              <div aria-hidden className="flex h-40 items-center justify-center">{tiles[i].art}</div>
              <div><h3 className="m-0 text-[clamp(1.375rem,2.2vw,1.75rem)] leading-tight">{t}</h3><p className="mb-0 mt-2 text-base">{d}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
