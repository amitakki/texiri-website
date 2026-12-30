import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Code2, MessageCircle, Mic, Play, Plus, Rocket, Sprout, Star, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { CommunityNetwork } from "@/components/CommunityNetwork";
import { Breadcrumbs, isUnconfirmed } from "@/components/sections";

export const metadata: Metadata = {
  title: "TEXIRI AI Community: Learn AI Together",
  description: "The TEXIRI AI Community is a learning community for anyone curious about AI: students, professionals, developers, educators and entrepreneurs. Learning paths, online sessions, workshops and project showcases. Started in Vijayapura.",
  alternates: { canonical: "/ai-community/" },
};

// TODO(cms, step 8): LearningPath, CommunityEvent (with Event JSON-LD), CommunityProject, FAQ.
// Content decisions M1–M7 (Nov 2026): no member count or photos, sessions online for now, no event list,
// and no project showcase or resource library until they exist.

// Small drawings for the "What you get" tiles. Decorative: they show the idea, not real sessions, projects or people.
const steps = (
  <div className="flex h-full items-end gap-3">
    {["h-[34%] bg-com-surface", "h-[64%] bg-com-surface", "h-full bg-navy-900 text-com"].map((c, i) => <span key={c} className={`rounded-com-sm grid flex-1 place-items-center text-xl font-extrabold ${c}`}>{i + 1}</span>)}
  </div>
);
const talk = (
  <div className="flex h-full flex-col justify-center gap-3">
    <span className="flex max-w-[80%] items-center gap-3 rounded-pill bg-com-surface px-4 py-3"><Mic className="size-5 flex-none text-com-blue" /><span className="flex flex-1 items-center gap-1">{[10, 18, 26, 14, 22, 30, 16, 24, 12, 20, 8].map((h, i) => <span key={i} className="w-1.5 rounded-full bg-com-blue" style={{ height: h }} />)}</span></span>
    <span className="flex w-1/2 items-center gap-3 self-end rounded-pill bg-com-blue px-4 py-3"><MessageCircle className="size-5 flex-none text-com-surface" /><span className="h-2 flex-1 rounded-full bg-com-surface/60" /></span>
  </div>
);
const code = (
  <div className="rounded-com-sm flex h-full flex-col bg-navy-900 p-4 font-mono text-[13px] leading-relaxed text-on-navy">
    <span className="mb-2 flex items-center justify-between"><span className="flex gap-1.5">{["bg-com-orange", "bg-com", "bg-on-navy/40"].map((c) => <span key={c} className={`size-2.5 rounded-full ${c}`} />)}</span><Play className="size-4 text-com" /></span>
    <span><span className="text-com">import</span> ideas</span><span>app = ideas.<span className="text-com">build</span>()</span><span>app.<span className="text-com">run</span>()</span>
  </div>
);
const showcase = (
  <div className="rounded-com-sm flex h-full flex-col gap-3 bg-com-surface p-4">
    <span className="rounded-chip grid min-h-0 flex-1 place-items-center bg-linear-to-r from-com-orange to-com"><Rocket className="size-9 text-navy-900" /></span>
    <span className="flex justify-center gap-1.5">{[1, 2, 3, 4, 5].map((i) => <Star key={i} className="size-5 fill-com text-com-600" />)}</span>
  </div>
);
const mentor = (
  <div className="flex h-full items-center justify-center">
    <span className="grid size-20 place-items-center rounded-full bg-com text-navy-900"><UserRound className="size-9" /></span>
    <span className="w-14 border-t-2 border-dashed border-com" />
    <span className="grid size-14 place-items-center rounded-full border-2 border-com text-com"><UserRound className="size-6" /></span>
  </div>
);
const perks: { t: string; d: string; art: ReactNode; tile: string }[] = [
  { t: "Learning paths", d: "Beginner to advanced, in a sensible order.", art: steps, tile: "bg-com lg:col-span-3" },
  { t: "Live sessions", d: "Talks and Q&As you can join online.", art: talk, tile: "bg-com-blue-tint-strong lg:col-span-3" },
  { t: "Hands-on workshops", d: "Build something real in an afternoon.", art: code, tile: "bg-com-tint-strong lg:col-span-2" },
  { t: "Project showcases", d: "Show your work and get friendly feedback.", art: showcase, tile: "bg-com-orange-tint lg:col-span-2" },
  { t: "Mentorship", d: "Learn from Texiri practitioners who build AI for a living.", art: mentor, tile: "surface-dark bg-navy-900 text-on-navy sm:max-lg:col-span-2 lg:col-span-2" },
];
// Levels only; the topics in each path are not fixed yet (content decision M5).
const paths = [
  { level: "Beginner", t: "AI from zero", d: "No code needed to start.", icon: Sprout, rise: "lg:mt-24" },
  { level: "Intermediate", t: "Build with Python", d: "Comfortable with basics? Start building.", icon: Code2, rise: "lg:mt-12" },
  { level: "Advanced", t: "Ship it", d: "For people already building models.", icon: Rocket, rise: "" },
];
const faqs = [
  { q: "Do I need to know how to code?", a: "No. The beginner path starts without code. You can pick up Python later if you want to." },
  { q: "Where do sessions happen?", a: "Online for now. In-person sessions in Vijayapura will be announced." },
  { q: "Will I get sales emails from Texiri?", a: "No. Community members only receive community updates, and you can unsubscribe at any time." },
  { q: "Can I present my own project?", a: "Yes, please. Showcases are open to members at every level." },
];
const kicker = "mb-3 block text-[13px] font-bold uppercase tracking-[0.08em] text-com-ink";
const h2 = "m-0 text-[clamp(1.875rem,4vw,3rem)] leading-[1.05] tracking-[-0.02em]";
const darkBtn = "rounded-pill inline-flex min-h-13 items-center gap-2.5 bg-navy-900 px-6 font-extrabold text-com-surface no-underline hover:bg-navy-700 hover:text-com-surface";

export default function CommunityPage() {
  return (
    <div className="bg-com-bg">
      <section aria-labelledby="hero-h" className="surface-bright overflow-hidden bg-com text-navy-900">
        <Breadcrumbs tone="yellow" items={[{ label: "Home", href: "/" }, { label: "AI Community", href: "/ai-community/" }]} />
        <div className="container-content grid items-center gap-x-[clamp(2rem,4vw,4rem)] gap-y-12 pb-[clamp(3rem,6vw,5rem)] pt-[clamp(2rem,4vw,3.5rem)] lg:grid-cols-[1.1fr_1fr]">
          <div className="hero-enter">
            <span className="rounded-pill mb-6 inline-flex items-center gap-2 bg-navy-900 px-3.5 py-1.5 text-[13px] font-bold text-com-surface"><span aria-hidden className="size-2 rounded-full bg-com" />TEXIRI AI Community · started in Vijayapura</span>
            <h1 id="hero-h" className="m-0 text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[0.96] tracking-[-0.035em]">
              <span className="block">Learn AI.</span><span className="block">Build with AI.</span><span className="block text-com-blue">Grow together.</span>
            </h1>
            <p className="mb-0 mt-7 max-w-[48ch] text-lead">A community for anyone curious about AI, whether you&apos;re opening your first notebook or shipping models at work. It began as the Vijayapura AI Club and is open to learners everywhere.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/ai-community/join/" className={darkBtn} data-track="community_join_click">Join the community<ArrowRight aria-hidden className="size-4.5" /></Link>
              <a href="#paths" className="rounded-pill inline-flex min-h-13 items-center border-2 border-navy-900 px-6 font-extrabold text-navy-900 no-underline hover:bg-navy-900/10 hover:text-navy-900">See the learning paths</a>
            </div>
          </div>
          <CommunityNetwork />
        </div>
      </section>

      <section id="about" aria-labelledby="who-h" className="scroll-mt-18 py-[clamp(3.5rem,8vw,7rem)]">
        <div className="container-content grid items-end gap-x-[clamp(2rem,5vw,5rem)] gap-y-6 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <span className={kicker}>Who it&apos;s for</span>
            <h2 id="who-h" className="m-0 max-w-[14ch] text-[clamp(2.25rem,6vw,4.75rem)] leading-none tracking-[-0.03em]">Everyone curious about AI. <span className="text-com-blue">Really.</span></h2>
          </div>
          <p className="m-0 max-w-[44ch] text-lg text-muted">No experience needed. Bring your questions; we&apos;ll bring the patience, the examples and a group of people learning the same thing.</p>
        </div>
      </section>

      <section aria-labelledby="get-h" className="pb-[clamp(4rem,9vw,7.5rem)]">
        <div className="container-content">
          <span className={kicker}>What you get</span>
          <h2 id="get-h" className={h2}>Five ways to level up</h2>
          {/* Two wide tiles, then three; on tablets the fifth fills the last row. */}
          <ul className="m-0 mt-[clamp(2rem,4vw,3.5rem)] grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-6">
            {perks.map((p) => (
              <li key={p.t} className={`flex flex-col gap-6 rounded-[24px] p-[clamp(1.25rem,2.5vw,2rem)] ${p.tile}`}>
                <div aria-hidden className="h-36 md:h-44">{p.art}</div>
                <div className="mt-auto"><h3 className="m-0 text-[clamp(1.375rem,2.2vw,1.75rem)] leading-tight">{p.t}</h3><p className="mb-0 mt-1.5 text-base">{p.d}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="paths" aria-labelledby="paths-h" className="surface-dark scroll-mt-18 bg-navy-900 py-[clamp(4rem,9vw,7.5rem)] text-on-navy">
        <div className="container-content">
          <span className="mb-3 block text-[13px] font-bold uppercase tracking-[0.08em] text-com">Learning paths</span>
          <h2 id="paths-h" className={h2}>Start where you are</h2>
          {/* From lg up the cards climb from beginner to advanced. */}
          <ol className="m-0 mt-[clamp(2rem,4vw,3.5rem)] grid list-none gap-4 p-0 lg:-mt-6 lg:grid-cols-3">
            {paths.map((p, i) => (
              <li key={p.level} className={`lift relative flex flex-col rounded-[24px] border border-on-navy/15 bg-navy-800 p-[clamp(1.5rem,2.5vw,2rem)] ${p.rise}`}>
                <div className="flex items-center justify-between">
                  <span className="grid size-14 place-items-center rounded-full bg-com text-navy-900"><p.icon aria-hidden className="size-7" /></span>
                  <span aria-hidden className="flex items-end gap-1.5">{[0, 1, 2].map((n) => <span key={n} className={`w-2.5 rounded-full ${["h-4", "h-7", "h-10"][n]} ${n <= i ? "bg-com" : "bg-on-navy/20"}`} />)}</span>
                </div>
                <span className="mt-8 text-sm font-bold text-com">{p.level}</span>
                <h3 className="m-0 mt-1 text-[clamp(1.5rem,2.4vw,2rem)] leading-tight">{p.t}</h3>
                <p className="mb-0 mt-2 text-base text-on-navy-muted">{p.d}</p>
                <Link href="/ai-community/join/" className="mt-6 flex min-h-11 items-center gap-2 font-extrabold text-on-navy no-underline after:absolute after:inset-0 after:rounded-[24px] hover:text-com">Start this path<span className="sr-only"> ({p.level})</span><ArrowRight aria-hidden className="size-4.5" /></Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="events" aria-labelledby="ev-h" className="scroll-mt-18 py-[clamp(4rem,9vw,7.5rem)]">
        <div className="container-content">
          {/* A ticket: the stub and the ticket are split by a dashed tear line. */}
          <div className="grid overflow-hidden rounded-[24px] bg-com-tint-strong lg:grid-cols-[18rem_1fr]">
            <div className="flex items-center gap-4 bg-com p-[clamp(1.5rem,3vw,2.5rem)] lg:flex-col lg:items-start lg:justify-between">
              <CalendarDays aria-hidden className="size-12 flex-none" />
              <span className="text-xl font-extrabold leading-tight">Next sessions<span className="block font-semibold">Online, date to come</span></span>
            </div>
            <div className="flex flex-col items-start border-dashed border-navy-900/40 p-[clamp(1.5rem,4vw,3.5rem)] max-lg:border-t-2 lg:border-l-2">
              <span className={kicker}>Events &amp; workshops</span>
              <h2 id="ev-h" className={h2}>Coming up</h2>
              <p className="mb-0 mt-4 max-w-[52ch] text-lg">The next sessions are being planned. Members hear about them first, with the date, the level and how to join online.</p>
              <Link href="/ai-community/join/" data-track="community_event_register" className={`mt-7 ${darkBtn}`}>Join to hear first<ArrowRight aria-hidden className="size-4.5" /></Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-h" className="pb-[clamp(4rem,9vw,7.5rem)]">
        <div className="container-content grid items-start gap-x-[clamp(2rem,5vw,5rem)] gap-y-8 lg:grid-cols-[1fr_2fr]">
          <div><span className={kicker}>FAQs</span><h2 id="faq-h" className={`${h2} max-w-[12ch]`}>Good questions</h2></div>
          <div className="flex min-w-0 flex-col gap-3">
            {faqs.map((f) => (
              <details key={f.q} className="rounded-com group border-2 border-com-tint-strong px-6 open:bg-com-tint">
                <summary className="flex min-h-16 items-center justify-between gap-4 py-3 text-lg font-extrabold">{f.q}<span aria-hidden className="grid size-9 flex-none place-items-center rounded-full bg-com"><Plus className="size-5 transition-transform group-open:rotate-45" /></span></summary>
                <p className="mb-5 mt-0 max-w-[64ch]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.filter((f) => !isUnconfirmed(f.a)).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
      </section>

      <section id="join" aria-labelledby="join-h" className="surface-bright relative isolate overflow-hidden bg-com py-[clamp(4rem,9vw,7.5rem)] text-navy-900">
        <span aria-hidden className="absolute -right-24 -top-32 -z-10 size-96 rounded-full bg-com-surface/25" />
        <span aria-hidden className="absolute -bottom-40 left-[8%] -z-10 size-80 rounded-full bg-com-orange/40" />
        <div className="container-content flex flex-col items-center text-center">
          <h2 id="join-h" className="m-0 max-w-[16ch] text-[clamp(2.25rem,6vw,4.75rem)] leading-none tracking-[-0.03em]">Your seat is saved. Come learn with us.</h2>
          <p className="mb-0 mt-6 max-w-[44ch] text-lg">Joining takes a minute. We&apos;ll only email you about community sessions.</p>
          <Link href="/ai-community/join/" className={`mt-8 ${darkBtn}`}>Join the community<ArrowRight aria-hidden className="size-4.5" /></Link>
        </div>
      </section>
    </div>
  );
}
