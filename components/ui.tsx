import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MoveHorizontal } from "lucide-react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

type Variant = "primary" | "secondary" | "navy" | "outline-on-navy" | "ai";
const variants: Record<Variant, string> = {
  primary: "bg-accent text-ink hover:bg-accent-600 active:bg-accent-700 active:text-on-navy",
  secondary: "border-2 border-ink text-ink hover:bg-ink/5",
  navy: "bg-navy-900 text-on-navy hover:bg-navy-700 hover:text-on-navy",
  "outline-on-navy": "border-2 border-on-navy text-on-navy hover:bg-navy-700 hover:text-on-navy",
  ai: "bg-ai text-navy-900 hover:bg-ai-600 hover:text-navy-900",
};

/** Labels are flush left (Modernist). Min height 52px desktop / 48px mobile → ≥44px targets; the padding only shows when a label wraps. */
export function Button({ variant = "primary", arrow, className = "", children, ...props }:
  ComponentProps<typeof Link> & { variant?: Variant; arrow?: boolean }) {
  return (
    <Link {...props} className={`inline-flex min-h-12 items-center justify-start gap-2.5 rounded-control px-5 py-2.5 text-base font-extrabold no-underline md:min-h-13 ${variants[variant]} ${className}`}>
      {children}
      {arrow && <ArrowRight aria-hidden className="size-4.5 flex-none" />}
    </Link>
  );
}

/** Orange on SAP pages, AI blue on AI pages; each steps down to its darker ink on light backgrounds to keep contrast. */
export function Kicker({ children, onNavy, vertical = "sap" }: { children: ReactNode; onNavy?: boolean; vertical?: "sap" | "ai" }) {
  const color = vertical === "ai" ? (onNavy ? "text-ai" : "text-ai-ink") : onNavy ? "text-accent" : "text-accent-700";
  return <span className={`mb-4 block text-kicker font-semibold uppercase tracking-[0.1em] ${color}`}>{children}</span>;
}

/** Proof placeholder — every unverified claim carries one until Texiri confirms it. */
export function Placeholder({ children = "TO VERIFY" }: { children?: ReactNode }) {
  return <span className="inline-flex rounded-chip border border-dashed border-accent-700 bg-accent-100 px-2 py-0.5 text-[11px] font-bold tracking-[0.06em] text-accent-800">{children}</span>;
}

export function PilotLabel() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-chip bg-navy-900 px-2.5 py-1 text-xs font-bold uppercase tracking-[0.06em] text-on-navy">
      <span className="size-2 bg-accent" aria-hidden /> Pilot · in development
    </span>
  );
}

export function Section({ id, labelledBy, tone = "ground", ruled, className = "", children }:
  { id?: string; labelledBy?: string; tone?: "ground" | "surface" | "navy" | "accent"; ruled?: boolean; className?: string; children: ReactNode }) {
  const tones = { ground: "", surface: "bg-surface", navy: "surface-dark bg-navy-900 text-on-navy", accent: "surface-bright bg-logo-fade text-navy-900" };
  return (
    <section id={id} aria-labelledby={labelledBy} className={`py-section ${tones[tone]} ${ruled ? "rule-section" : ""} ${className}`}>
      <div className="container-content">{children}</div>
    </section>
  );
}

export function H2({ id, children, className = "" }: { id: string; children: ReactNode; className?: string }) {
  return <h2 id={id} className={`m-0 max-w-[22ch] text-h2 ${className}`}>{children}</h2>;
}

/**
 * Image slot. Set `placeholder` while the image is a stand-in illustration from public/images/placeholders/
 * (shows a badge; tracked in docs/content-decisions.md). Swapping in the real photo is a change of `src`.
 * `ratio` takes Tailwind aspect classes and may be responsive, e.g. "aspect-[4/3] md:aspect-[21/9]".
 */
const HYPHENATED = /(RE-FX|go-live)/i;

/** Stops a headline from breaking at the hyphen in "RE-FX" or "go-live". */
export const keepWhole = (text: ReactNode): ReactNode =>
  typeof text !== "string" ? text : text.split(HYPHENATED).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part));

export function SiteImage({ src, alt, ratio = "aspect-video", placeholder, priority, sizes = "(min-width: 1024px) 50vw, 100vw", className = "", imgClassName = "" }:
  { src: string; alt: string; ratio?: string; placeholder?: boolean; priority?: boolean; sizes?: string; className?: string; imgClassName?: string }) {
  return (
    <div className={`img-zoom @container relative overflow-hidden rounded-card bg-surface ${ratio} ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={src.endsWith(".svg")} className={`object-cover ${imgClassName}`} />
      {/* Shorter badge on small tiles so it never wraps over the picture */}
      {placeholder && <span className="absolute bottom-2 left-2 whitespace-nowrap @sm:bottom-3 @sm:left-3"><Placeholder><span className="@max-[14rem]:hidden">PLACEHOLDER IMAGE</span><span className="hidden @max-[14rem]:inline">PLACEHOLDER</span></Placeholder></span>}
    </div>
  );
}

/**
 * An image with text in it (a diagram or chart). From md up it is a plain SiteImage. On phones, shrinking it to the screen
 * would make its labels unreadable, so it keeps `mobileWidth` (wide enough for the labels to be about 11–12px) inside a
 * strip that scrolls sideways, with a link to the full-size file for pinch zoom.
 */
export function Diagram({ mobileWidth, className = "", ...image }: ComponentProps<typeof SiteImage> & { mobileWidth: string }) {
  return (
    <div className={className}>
      <div role="region" aria-label="Diagram: scroll sideways to see all of it" tabIndex={0} className="outline-offset-2 focus-visible:outline-3 focus-visible:outline-ink max-md:overflow-x-auto">
        <div style={{ "--diagram-w": mobileWidth } as CSSProperties} className="max-md:w-(--diagram-w)">
          <SiteImage {...image} />
        </div>
      </div>
      {/* The link's vertical padding enlarges its tap area without changing the line height. */}
      <p className="mb-0 mt-2 text-sm text-muted md:hidden">
        <MoveHorizontal aria-hidden className="mr-1.5 inline size-4 align-[-0.2em]" />Swipe sideways to see the whole diagram, or{" "}
        <a href={image.src} target="_blank" rel="noopener" className="py-3 font-bold text-ink">open it full size</a>.
      </p>
    </div>
  );
}
