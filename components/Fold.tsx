"use client";

import { Plus } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/** Runs `sync(wide)` now and whenever the screen crosses the md breakpoint. */
function useWide(sync: (wide: boolean) => void) {
  const latest = useRef(sync);
  latest.current = sync;
  useLayoutEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const run = () => latest.current(mq.matches);
    run();
    // Folding moves everything below it, so a link such as /2klicks/#demo has to find its section again.
    const target = !mq.matches && window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    const frame = target ? requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant" })) : 0;
    mq.addEventListener("change", run);
    return () => { cancelAnimationFrame(frame); mq.removeEventListener("change", run); };
  }, []);
}

/**
 * Keeps every <details> inside `root` open from md up and folds them on phones (all but the first with `keepFirst`). They are
 * rendered open, so the text is in the page for search engines and without JavaScript.
 */
export function useFoldOnPhones(root: RefObject<HTMLElement | null>, keepFirst = false) {
  useWide((wide) => {
    root.current?.querySelectorAll("details").forEach((d, i) => {
      d.open = wide || (keepFirst && i === 0);
      // From md up the headings do nothing, so they are not keyboard stops either.
      const summary = d.querySelector("summary");
      if (summary) summary.tabIndex = wide ? -1 : 0;
    });
  });
}

const columns = { 2: "md:grid-cols-2", 4: "md:grid-cols-2 lg:grid-cols-4", 5: "md:grid-cols-3 lg:grid-cols-5" } as const;

/** Titles with a line of text each: a grid of cards from md up, and on phones one card whose rows open and close. */
export function FoldCards({ items, label, cols = 2, className = "" }: { items: { t: string; d: ReactNode }[]; label: string; cols?: keyof typeof columns; className?: string }) {
  const root = useRef<HTMLUListElement>(null);
  useFoldOnPhones(root, true);
  return (
    <ul ref={root} aria-label={label} className={`m-0 grid list-none p-0 max-md:card md:gap-4 ${columns[cols]} ${className}`}>
      {items.map((it) => (
        <li key={it.t} className="border-hairline max-md:border-b max-md:last:border-b-0 md:card">
          <details open className="group px-5 md:p-6">
            <summary className="flex min-h-14 items-center justify-between gap-4 py-2 md:pointer-events-none md:min-h-0 md:py-0">
              <h3 className="m-0 text-[17px] md:text-[19px]">{it.t}</h3>
              <Plus aria-hidden className="size-5 flex-none transition-transform group-open:rotate-45 md:hidden" />
            </summary>
            <div className="pb-5 text-[15px] text-muted md:mt-2 md:pb-0">{it.d}</div>
          </details>
        </li>
      ))}
    </ul>
  );
}

/** Rows of a comparison table that open and close on phones, where each row is stacked. From md up it is a normal table row. */
export function FoldRows({ rows }: { rows: { title: string; cells: ReactNode[] }[] }) {
  // null: everything is shown (on the server, without JavaScript and from md up)
  const [open, setOpen] = useState<number[] | null>(null);
  useWide((wide) => setOpen(wide ? null : [0]));
  return (
    <tbody>
      {rows.map((r, i) => {
        const shown = open === null || open.includes(i);
        return (
          <tr key={r.title} className={`border-b border-rule ${shown ? "max-md:pb-4" : ""}`}>
            <th scope="row" className="py-4 pr-4 text-left font-extrabold max-md:p-0">
              <span className="max-md:hidden">{r.title}</span>
              <button type="button" aria-expanded={shown} onClick={() => setOpen((o) => (o === null ? [i] : o.includes(i) ? o.filter((x) => x !== i) : [...o, i]))}
                className="flex min-h-14 w-full items-center justify-between gap-4 text-left text-[17px] font-extrabold md:hidden">
                {r.title}<Plus aria-hidden className={`size-5 flex-none transition-transform ${shown ? "rotate-45" : ""}`} />
              </button>
            </th>
            {r.cells.map((c, k) => <td key={k} className={`py-4 pr-4 max-md:py-1 ${shown ? "" : "max-md:hidden!"}`}>{c}</td>)}
          </tr>
        );
      })}
    </tbody>
  );
}
