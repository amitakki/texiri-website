"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Blocks that reveal on scroll: every direct child of a section's .container-content. Grids and lists reveal item by item. */
const BLOCKS = "main .container-content > *";
const isGroup = (el: Element) =>
  el.children.length > 1 && (el.tagName === "UL" || el.tagName === "OL" || /(^|\s)grid(\s|$)/.test(el.className)) && !el.querySelector("form, input");

/** "20,000+", "99.9%" or "120 TB": what comes before the number, the number, and what comes after. */
const NUMBER = /^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/;

/** Counts an element marked `data-count` up from zero to the number it shows, then leaves the original text in place. */
function countUp(el: HTMLElement) {
  const node = el.firstChild;
  const final = node?.nodeValue ?? "";
  const m = final.match(NUMBER);
  const to = m ? Number(m[2].replace(/,/g, "")) : 0;
  if (!node || !m || !to || el.childNodes.length > 1) return () => {};
  const decimals = m[2].split(".")[1]?.length ?? 0;
  const start = performance.now();
  let frame = 0;
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, now - start) / 1300);
    const value = to * (1 - (1 - t) ** 3);
    node.nodeValue = t === 1 ? final : m[1] + value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + m[3];
    if (t < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => { cancelAnimationFrame(frame); node.nodeValue = final; };
}

/**
 * Scroll reveal for every page, and numbers that count up as they appear. Only content that starts below the fold is hidden, and only once JS has run,
 * so nothing flashes and nothing stays hidden without JS. Off when the visitor prefers reduced motion.
 */
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    let io: IntersectionObserver | undefined;
    const stops: (() => void)[] = [];

    const frame = requestAnimationFrame(() => {
      const targets: HTMLElement[] = [];
      for (const block of document.querySelectorAll<HTMLElement>(BLOCKS)) {
        // Heroes have their own CSS entrance (hero-enter); opt-outs use data-no-reveal.
        if (block.closest(".hero-enter, .hero-enter-late, [data-no-reveal]")) continue;
        // A group is often inside a plain wrapper that only adds the space above it.
        const inner = !isGroup(block) && block.children.length === 1 ? block.children[0] : block;
        if (isGroup(inner)) {
          const items = Array.from(inner.children) as HTMLElement[];
          if (items.length === 2 && inner.tagName === "DIV") { items[0].classList.add("from-left"); items[1].classList.add("from-right"); }
          targets.push(...items);
        } else targets.push(block);
      }
      const fold = window.innerHeight * 0.9;
      const armed = targets.filter((el) => !el.classList.contains("reveal-in") && el.getBoundingClientRect().top > fold);

      io = new IntersectionObserver(
        (entries) => {
          // Items that arrive together come in one after another.
          entries
            .filter((e) => e.isIntersecting)
            .map((e) => e.target as HTMLElement)
            .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
            .forEach((el, i) => {
              el.style.setProperty("--reveal-delay", `${Math.min(i, 5) * 80}ms`);
              el.classList.add("reveal-in");
              io?.unobserve(el);
              for (const n of el.matches("[data-count]") ? [el] : el.querySelectorAll<HTMLElement>("[data-count]")) stops.push(countUp(n));
            });
        },
        { rootMargin: "0px 0px -6% 0px" },
      );
      for (const el of armed) { el.classList.add("reveal-armed"); io.observe(el); }
    });

    return () => { cancelAnimationFrame(frame); io?.disconnect(); stops.forEach((stop) => stop()); };
  }, [pathname]);

  return null;
}
