"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { SiteImage } from "@/components/ui";
import type { Photo } from "@/lib/photos/schema";

type Props = {
  photos: Photo[];
  /** Names the carousel for screen readers, e.g. the set's caption. */
  label: string;
  ratio: string;
  sizes?: string;
  className?: string;
};

/**
 * Up to four photos in one frame: swipe or scroll sideways, or use the arrow buttons. No autoplay. A single photo
 * renders as a plain image. Slides snap with CSS scroll snap, so it works by touch, trackpad and keyboard alike.
 */
export function PhotoCarousel({ photos, label, ratio, sizes, className = "" }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const n = photos.length;

  if (n <= 1) return photos[0] ? <SiteImage {...photos[0]} ratio={ratio} sizes={sizes} className={className} /> : null;

  const go = (to: number) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(n - 1, to));
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: smooth ? "smooth" : "auto" });
    setIndex(next);
  };
  const arrow = "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-hairline bg-ground/90 shadow-card text-ink hover:bg-ground disabled:hidden";

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className={`relative ${className}`}>
      <div
        ref={track}
        // Focusable, so keyboard users can scroll it with the arrow keys too.
        tabIndex={0}
        className="flex h-full snap-x snap-mandatory overflow-x-auto outline-offset-2 [scrollbar-width:none] focus-visible:outline-3 focus-visible:outline-ink [&::-webkit-scrollbar]:hidden"
        onScroll={(e) => {
          const el = e.currentTarget;
          const at = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
          if (at !== index) setIndex(at);
        }}
      >
        {photos.map((p, i) => (
          <div key={p.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`} className="h-full w-full flex-none snap-start">
            <SiteImage {...p} ratio={ratio} sizes={sizes} className="h-full" />
          </div>
        ))}
      </div>
      <button type="button" className={`${arrow} left-2`} onClick={() => go(index - 1)} disabled={index === 0} aria-label={`Previous photo: ${label}`}>
        <ChevronLeft aria-hidden className="size-5" />
      </button>
      <button type="button" className={`${arrow} right-2`} onClick={() => go(index + 1)} disabled={index === n - 1} aria-label={`Next photo: ${label}`}>
        <ChevronRight aria-hidden className="size-5" />
      </button>
      <span aria-hidden className="absolute right-3 top-3 rounded-chip bg-navy-900 px-2 py-0.5 text-xs font-bold text-on-navy">{index + 1} / {n}</span>
      <span aria-live="polite" className="sr-only">Photo {index + 1} of {n}</span>
    </div>
  );
}
