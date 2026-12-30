import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/sections";
import { CommunityJoinForm } from "@/components/CommunityJoinForm";

export const metadata: Metadata = {
  title: "Join the TEXIRI AI Community",
  description: "Join the TEXIRI AI Community: learning paths, online sessions, workshops and projects for students, professionals, developers, educators and entrepreneurs. No experience needed.",
  alternates: { canonical: "/ai-community/join/" },
};

export default function JoinPage() {
  return (
    <div className="bg-com-bg">
      <section aria-labelledby="hero-h" className="surface-bright bg-com pb-[clamp(4rem,8vw,7rem)] text-navy-900 lg:bg-[linear-gradient(90deg,var(--color-com)_50%,var(--color-com-bg)_50%)]">
        <Breadcrumbs tone="yellow" items={[{ label: "Home", href: "/" }, { label: "AI Community", href: "/ai-community/" }, { label: "Join", href: "/ai-community/join/" }]} />
        <div className="container-content grid items-start gap-[clamp(2rem,5vw,4.5rem)] pt-[clamp(2rem,4vw,3.5rem)] lg:grid-cols-[2fr_3fr]">
          <div className="hero-enter flex flex-col gap-6 lg:sticky lg:top-28">
            <span className="rounded-pill self-start bg-navy-900 px-3.5 py-1.5 text-[13px] font-bold text-com-surface">TEXIRI AI Community</span>
            <h1 id="hero-h" className="m-0 max-w-[12ch] text-[clamp(2.5rem,5vw,4.25rem)] leading-none tracking-[-0.03em]">Pull up a chair. Let&apos;s learn AI.</h1>
            <p className="m-0 max-w-[44ch] text-lg">Join to hear about online sessions and workshops, and to share your projects with other members.</p>
            <div className="flex flex-col gap-2 border-t-2 border-navy-900/20 pt-5">
              <strong>Why we ask for this</strong>
              <p className="m-0 text-[15px]">Your city helps us plan in-person sessions. Your role and experience help us suggest the right learning path. That&apos;s all we use them for.</p>
              <p className="m-0 text-[15px]">Your details are kept separate from Texiri&apos;s business enquiries and are never used for sales. Read the <Link href="/legal/privacy/" className="font-bold text-navy-900 underline">Privacy Policy</Link>.</p>
            </div>
          </div>
          <div className="hero-enter-late rounded-[24px] bg-com-surface p-[clamp(1.25rem,3vw,2.5rem)] shadow-md"><CommunityJoinForm /></div>
        </div>
      </section>
    </div>
  );
}
