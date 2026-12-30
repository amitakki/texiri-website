import type { Metadata } from "next";
import { getPhotos } from "@/lib/photos/store";
import { PhotoSetFigure } from "@/components/PhotoSet";
import { shambhavi108 } from "@/lib/company";
import { Breadcrumbs } from "@/components/sections";
import { Shambhavi108, ShambhaviProgramme } from "@/components/Shambhavi108";
import { ShambhaviForm } from "@/components/ShambhaviForm";
import { contact } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shambhavi 108 Career Restart Programme",
  description: "Shambhavi 108 is a Texiri Solutions training programme for people restarting their career in software after a career break. Register in four short steps.",
  alternates: { canonical: "/careers/shambhavi-108/" },
};

export default async function Shambhavi108Page() {
  return (
    <>
      <Shambhavi108 breadcrumbs={<Breadcrumbs tone="yellow" items={[{ label: "Home", href: "/" }, { label: "Careers", href: "/careers/" }, { label: "Shambhavi 108", href: "/careers/shambhavi-108/" }]} />} />

      <section aria-labelledby="about-h" className="py-section">
        <div className="container-content grid items-center gap-[clamp(2rem,5vw,5rem)] lg:grid-cols-[1.15fr_1fr]">
          <div>
            <h2 id="about-h" className="m-0 max-w-[15ch] text-[clamp(2.25rem,5.4vw,4.5rem)] leading-none tracking-[-0.03em]">A break in your CV is <span className="text-accent-700">not the end</span> of your career.</h2>
            <p className="mb-0 mt-7 max-w-[44ch] text-lead text-muted">{shambhavi108.format}</p>
          </div>
          <PhotoSetFigure set={(await getPhotos()).learners} ratio="aspect-[8/5]" />
        </div>
      </section>

      <ShambhaviProgramme />

      <section id="register" aria-labelledby="reg-h" className="rule-section scroll-mt-20 bg-surface py-section">
        <div className="container-content grid items-start gap-[clamp(2rem,4vw,3.5rem)] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="surface-bright rounded-[24px] bg-com p-[clamp(1.5rem,3vw,2.5rem)] text-navy-900 lg:sticky lg:top-24">
            <span className="mb-3 block text-kicker font-bold uppercase tracking-[0.1em]">Register</span>
            <h2 id="reg-h" className="m-0 text-h2">Tell us about yourself</h2>
            <p className="mb-0 mt-5 text-[17px]">Four short steps, about 15 minutes. Your answers are saved on this device as you go, so you can come back and finish later.</p>
            <p className="mb-0 mt-6 border-t-2 border-navy-900/20 pt-5 text-[15px]">Questions about the programme? Call <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="whitespace-nowrap font-bold text-navy-900 underline">{contact.phoneDisplay}</a> or email <a href={`mailto:${contact.email}`} className="font-bold text-navy-900 underline">{contact.email}</a>.</p>
          </div>
          <div className="min-w-0 [&>ol]:mt-0"><ShambhaviForm /></div>
        </div>
      </section>
    </>
  );
}
