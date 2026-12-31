import { Linkedin } from "lucide-react";
import { Kicker, SiteImage } from "./ui";
import type { PhotoManifest } from "@/lib/photos/schema";
import { leaders } from "@/lib/company";

/** Leadership on the About page (the separate leadership page redirects to /about/#leadership). */
export function LeadershipSection({ photos }: { photos: Pick<PhotoManifest, "founder" | "santosh"> }) {
  return (
    <section id="leadership" aria-labelledby="lead-h" className="rule-section scroll-mt-20 py-section">
      <div className="container-content">
        <Kicker>Leadership</Kicker>
        <h2 id="lead-h" className="m-0 max-w-[18ch] text-h2">Senior people who still work on the projects.</h2>
        {leaders.map((l, i) => (
          <article key={l.name} aria-labelledby={`leader-${i}-h`} className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-x-[clamp(2rem,4vw,4rem)] gap-y-6 card p-[clamp(1.25rem,3vw,2.25rem)] md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
            <div className="w-full max-w-[360px]"><SiteImage {...photos[l.image]} ratio="aspect-[4/5]" sizes="360px" /></div>
            <div className="flex flex-col gap-4">
              <span className="text-kicker font-semibold uppercase tracking-[0.1em] text-muted">{l.role}</span>
              <h3 id={`leader-${i}-h`} className="m-0 text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.05]">{l.name}</h3>
              {l.bio.map((p) => <p key={p} className="m-0 max-w-[56ch] text-[17px] leading-relaxed">{p}</p>)}
              <ul className="m-0 grid list-none gap-x-6 p-0 sm:grid-cols-2">
                {l.facts.map(([k, v]) => <li key={k} className="border-t border-hairline py-3"><strong>{k}</strong><div className="text-[15px] text-muted">{v}</div></li>)}
              </ul>
              {l.linkedin && <a href={l.linkedin} target="_blank" rel="noopener" data-track="outbound_linkedin_leader" className="flex min-h-11 items-center gap-2 self-start font-extrabold no-underline"><Linkedin aria-hidden className="size-4.5" />LinkedIn<span className="sr-only">: {l.name}</span> →<span className="sr-only"> (opens in a new tab)</span></a>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
