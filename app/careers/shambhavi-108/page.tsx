import type { Metadata } from "next";
import { getPhotos } from "@/lib/photos/store";
import { PhotoSetFigure } from "@/components/PhotoSet";
import { Kicker, H2 } from "@/components/ui";
import { shambhavi108 } from "@/lib/company";
import { Breadcrumbs } from "@/components/sections";
import { Shambhavi108 } from "@/components/Shambhavi108";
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
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Careers", href: "/careers/" }, { label: "Shambhavi 108", href: "/careers/shambhavi-108/" }]} />
      <Shambhavi108 />
      <section aria-labelledby="about-h" className="py-[clamp(3rem,6vw,5rem)]">
        <div className="container-content grid items-center gap-[clamp(2rem,4vw,4rem)] lg:grid-cols-2">
          <div>
            <H2 id="about-h" className="max-w-[20ch]">A break in your CV is not the end of your career.</H2>
            {/* The three "who / what / after" blocks are in the hero above. */}
            <p className="mb-0 mt-6 max-w-[48ch] text-lg text-muted">{shambhavi108.format}</p>
          </div>
          <PhotoSetFigure set={(await getPhotos()).learners} ratio="aspect-[8/5]" />
        </div>
      </section>
      <section id="register" aria-labelledby="reg-h" className="scroll-mt-20 border-t border-hairline bg-surface py-section">
        <div className="mx-auto max-w-[880px] px-[clamp(1.25rem,4vw,3rem)]">
          <Kicker>Register</Kicker>
          <H2 id="reg-h">Tell us about yourself</H2>
          <p className="mb-0 mt-4 max-w-[56ch] text-muted">Four short steps, about 15 minutes. Your answers are saved on this device as you go, so you can come back and finish later.</p>
          <ShambhaviForm />
          <p className="mb-0 mt-8 text-[15px] text-muted">Questions about the programme? Call <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="font-bold text-ink">{contact.phoneDisplay}</a> or email <a href={`mailto:${contact.email}`} className="font-bold text-ink">{contact.email}</a>.</p>
        </div>
      </section>
    </>
  );
}
