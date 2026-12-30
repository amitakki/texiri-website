"use client";

import Image from "next/image";
import { Check, Pause, Play } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { Button, Placeholder } from "@/components/ui";
import type { HeroService } from "@/lib/hero-services";

const ROTATE_MS = 8000;

/**
 * The home hero: one edge-to-edge card per service, filled by its photo with its title as the headline. Every eight
 * seconds the next card fades in over the last one while its photo pans and zooms (hero-fade-* and
 * hero-pan-* in globals.css). Rotation waits while the mouse is on a card's text, buttons, stats or the
 * controls, or keyboard focus is in the hero; it stops for good with the pause button or once the visitor picks a card
 * (dot or swipe), and never starts under reduced motion.
 */
export function HeroCarousel({ services, label }: { services: HeroService[]; label: string }) {
  const n = services.length;
  const touchX = useRef<number | null>(null);
  // `prev` is the card fading out (null until the first change).
  const [{ index, prev }, setView] = useState<{ index: number; prev: number | null }>({ index: 0, prev: null });
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  const rotating = playing && !hovered && !focused;
  useEffect(() => {
    if (!rotating) return;
    const timer = setInterval(() => { if (!document.hidden) setView((v) => ({ index: (v.index + 1) % n, prev: v.index })); }, ROTATE_MS);
    return () => clearInterval(timer);
  }, [rotating, n]);

  // Only the mouse pauses on hover: a touch would pause with no way to leave.
  const hoverPause = {
    onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === "mouse") setHovered(true); },
    onPointerLeave: () => setHovered(false),
  };

  const pick = (to: number) => {
    setPlaying(false);
    const next = (to + n) % n;
    if (next !== index) setView({ index: next, prev: index });
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="relative"
      onFocus={() => setFocused(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
    >
      <div
        className="grid touch-pan-y"
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          const dx = touchX.current === null ? 0 : e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 50) pick(index + (dx < 0 ? 1 : -1));
        }}
      >
        {services.map((s, i) => {
          const active = i === index;
          return (
            <div key={s.id} className={`relative col-start-1 row-start-1 overflow-hidden bg-navy-900 ${active ? "z-10" : "invisible"} ${active && prev !== null ? "hero-fade-in" : ""} ${i === prev ? "hero-fade-out" : ""}`}>
              <Image src={s.image} alt="" fill priority={i === 0} sizes="100vw" className={`object-cover ${s.imagePosition ?? ""} ${active || i === prev ? (i % 2 ? "hero-pan-out" : "hero-pan-in") : ""}`} />
              {/* Light shading only, so the photo shows across the whole card while white text keeps its contrast. */}
              <div aria-hidden className="absolute inset-0 bg-navy-900/65 sm:bg-navy-900/70 lg:bg-navy-900/55 xl:bg-navy-900/35" />
              <div aria-hidden className="absolute inset-0 hidden bg-linear-to-r from-navy-900/80 from-25% to-transparent to-85% lg:block" />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-navy-900/85 to-transparent" />
              <div role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}: ${s.title}`} inert={!active}
                className="surface-dark container-content relative flex h-full flex-col justify-between gap-7 pb-16 pt-[clamp(1.75rem,3.5vw,3rem)] text-on-navy lg:min-h-[clamp(29rem,calc(100svh-8.5rem),50rem)]">
                <div className="max-w-[46rem]" {...hoverPause}>
                  <h2 className="m-0 -ml-[0.04em] max-w-[20ch] text-display">{s.title}</h2>
                  <p className="mb-0 mt-5 text-lead">{s.text}</p>
                  <p className="mb-0 mt-3 text-[15px] font-bold leading-relaxed">
                    {s.pointers.map((p, k) => <Fragment key={p}><span className="whitespace-nowrap">{p}{k < s.pointers.length - 1 && <span className="text-accent"> |</span>}</span>{" "}</Fragment>)}
                  </p>
                  <ul className="m-0 mt-4 grid list-none gap-1.5 p-0 text-[15px] leading-snug lg:text-base">
                    {s.details.map((d) => <li key={d} className="grid grid-cols-[20px_1fr] gap-2.5"><Check aria-hidden className="mt-0.5 size-4.5 text-accent" />{d}</li>)}
                  </ul>
                  {/* No contact button here: the header's "Talk to an SAP expert" is on screen with it (content decision R34). */}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button href={s.href} variant="outline-on-navy" data-track="cta_click">{s.link}</Button>
                  </div>
                </div>
                <dl className="m-0 grid gap-x-6 gap-y-4 sm:grid-cols-3" {...hoverPause}>
                  {s.stats.map((st) => (
                    <div key={st.label} className="grid grid-cols-[8.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 border-t-2 border-accent pt-4 sm:grid-cols-1 sm:content-start">
                      <dt className="order-2 text-[15px] leading-snug">{st.label}</dt>
                      <dd className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-[clamp(1.75rem,2.5vw,2.25rem)] font-extrabold leading-none">
                        {st.value}
                        {st.placeholder && <Placeholder>SAMPLE</Placeholder>}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          );
        })}
      </div>
      {/* On the photo, along the bottom edge, in the space the cards leave with pb-16. */}
      <div className="surface-dark absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1" {...hoverPause}>
        {services.map((s, i) => (
          <button key={s.id} type="button" onClick={() => pick(i)} aria-label={`Show ${s.title}`} aria-current={i === index ? "true" : undefined} className="group grid size-8 place-items-center">
            <span aria-hidden className={`size-2.5 rounded-full transition-colors ${i === index ? "bg-accent" : "bg-on-navy/60 group-hover:bg-on-navy"}`} />
          </button>
        ))}
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause rotation" : "Start rotation"} className="ml-1 grid size-8 place-items-center text-on-navy hover:text-accent">
          {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
        </button>
      </div>
      <span aria-live={rotating ? "off" : "polite"} className="sr-only">Card {index + 1} of {n}: {services[index].title}</span>
    </div>
  );
}
