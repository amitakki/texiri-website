"use client";

import Image from "next/image";
import { Check, Pause, Play } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { Button, Placeholder } from "@/components/ui";
import { HeroPanel } from "@/components/HeroPanel";
import type { HeroService } from "@/lib/hero-services";

const ROTATE_MS = 8000;

/**
 * The home hero: one edge-to-edge navy card per service, with its title as the headline and, from lg up, an SAP-style panel
 * beside it. Behind each card is a dimmed photo that slowly zooms from lg up (hero-photo) and stands still while paused.
 * Every eight seconds the next card takes over: the photos cross-fade, and the old text goes before the new text
 * appears (hero-fade-* and hero-content-* in globals.css). Rotation waits while the mouse is on a card's text, panel, stats
 * or the controls, or keyboard focus is in the hero; it stops for good with the pause button or once the visitor picks a card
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

  // Only the first photo loads with the page; the others follow once it is done, well before their turn.
  const [allPhotos, setAllPhotos] = useState(false);
  useEffect(() => {
    const load = () => setAllPhotos(true);
    if (document.readyState === "complete") return load();
    window.addEventListener("load", load);
    return () => window.removeEventListener("load", load);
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
      className="relative bg-navy-900"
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
            <div key={s.id} className={`relative col-start-1 row-start-1 ${active ? "z-10" : "invisible"}`}>
              <div aria-hidden className={`absolute inset-0 overflow-hidden bg-navy-900 ${active && prev !== null ? "hero-fade-in" : ""} ${i === prev ? "hero-fade-out" : ""}`}>
                {(i === 0 || allPhotos) && (
                  <Image src={s.photo} alt="" fill priority={i === 0} sizes="100vw" className={`object-cover ${active || i === prev ? "hero-photo" : ""}`} style={{ objectPosition: s.photoFocus, animationPlayState: playing ? "running" : "paused" }} />
                )}
                <div className="hero-tint absolute inset-0" />
                <div className={`hero-glow absolute inset-0 opacity-40 ${i % 2 ? "" : "sap-glow"}`} />
              </div>
              <div role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}: ${s.title}`} inert={!active}
                className={`surface-dark container-content relative flex h-full flex-col justify-between gap-8 pb-20 pt-[clamp(1.75rem,3.5vw,3.5rem)] text-on-navy lg:min-h-[clamp(29rem,calc(100svh-8.5rem),50rem)] ${active && prev !== null ? "hero-content-in" : ""} ${i === prev ? "hero-content-out" : ""}`}>
                <div className="grid items-start gap-[clamp(2rem,5vw,5rem)] lg:grid-cols-[1.1fr_1fr]">
                <div className="max-w-[46rem]" {...hoverPause}>
                  <h2 className="m-0 -ml-[0.04em] max-w-[20ch] text-display">{s.title}</h2>
                  <p className="mb-0 mt-5 text-lead text-on-navy">{s.text}</p>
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
                {/* Hidden on phones and tablets, where the hero is already a full screen of text. */}
                <div className={`max-lg:hidden ${active ? "panel-live" : ""}`} {...hoverPause}><HeroPanel id={s.id} panel={s.panel} /></div>
                </div>
                <dl className="m-0 grid gap-x-6 gap-y-4 sm:grid-cols-3" {...hoverPause}>
                  {s.stats.map((st) => (
                    <div key={st.label} className="grid grid-cols-[8.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 border-t border-on-navy/25 pt-4 sm:grid-cols-1 sm:content-start">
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
      {/* Along the bottom edge, in the space the cards leave with pb-20. */}
      <div className="surface-dark absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1" {...hoverPause}>
        {services.map((s, i) => (
          <button key={s.id} type="button" onClick={() => pick(i)} aria-label={`Show ${s.title}`} aria-current={i === index ? "true" : undefined} className="group grid h-9 min-w-9 place-items-center">
            <span aria-hidden className={`h-2.5 rounded-full transition-all ${i === index ? "w-8 bg-accent" : "w-2.5 bg-on-navy/60 group-hover:bg-on-navy"}`} />
          </button>
        ))}
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause rotation" : "Start rotation"} className="ml-2 grid size-9 place-items-center rounded-full border border-on-navy/50 text-on-navy hover:border-accent hover:text-accent">
          {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
        </button>
      </div>
      <span aria-live={rotating ? "off" : "polite"} className="sr-only">Card {index + 1} of {n}: {services[index].title}</span>
    </div>
  );
}
