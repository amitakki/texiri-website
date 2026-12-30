import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { shambhavi108 } from "@/lib/company";
import { shambhaviLogo } from "@/lib/images";

/** Hero of /careers/shambhavi-108/. Careers links here with a card instead (app/careers/page.tsx). */
export function Shambhavi108() {
  return (
    <section id="shambhavi-108" aria-labelledby="s108-h" className="surface-bright scroll-mt-20 bg-logo-fade py-section text-navy-900">
      <div className="hero-enter container-content">
        <div className="grid items-center gap-x-[clamp(2rem,5vw,5rem)] gap-y-10 lg:grid-cols-[1fr_minmax(0,26rem)]">
          <div>
            <span className="mb-6 block text-kicker font-bold uppercase tracking-[0.1em]">Career restart programme</span>
            <h1 id="s108-h" className="m-0 -ml-[0.04em] text-[clamp(3.5rem,8vw,8rem)] leading-[0.9] tracking-[-0.04em] text-navy-900">Shambhavi 108</h1>
            <p className="mb-0 mt-8 max-w-[40ch] text-[clamp(1.125rem,1.8vw,1.5rem)] font-semibold leading-snug">{shambhavi108.summary}</p>
          </div>
          <Image {...shambhaviLogo} alt="Shambhavi 108 logo" priority sizes="(min-width: 1024px) 26rem, 90vw" className="h-auto w-full max-w-[26rem]" />
        </div>
        <div className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-6 md:grid-cols-3">
          {shambhavi108.blocks.map(([t, d]) => <div key={t} className="border-t-2 border-navy-900 pt-4"><h2 className="mb-2 mt-0 text-[22px] text-navy-900">{t}</h2><p className="m-0">{d}</p></div>)}
        </div>
        <div className="mt-[clamp(2.5rem,5vw,4rem)] flex flex-wrap gap-3">
          <Link href="/careers/shambhavi-108/#register" className="inline-flex min-h-13 items-center rounded-control gap-2.5 bg-navy-900 px-5 py-2.5 font-extrabold text-on-navy no-underline hover:bg-navy-700">Register for Shambhavi 108<ArrowRight aria-hidden className="size-4.5 flex-none" /></Link>
        </div>
      </div>
    </section>
  );
}
