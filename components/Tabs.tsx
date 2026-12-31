"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

/**
 * Accessible tabs (WAI-ARIA tabs pattern, automatic activation): arrow keys, Home and End move between tabs, and only the
 * selected tab is in the tab order. Panels are rendered on the server and passed in, so their content stays in the HTML.
 */
export function Tabs({ label, idBase, tabs }: { label: string; idBase: string; tabs: { id: string; label: string; panel: ReactNode }[] }) {
  const [selected, setSelected] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: KeyboardEvent) {
    const last = tabs.length - 1;
    const next = { ArrowRight: selected === last ? 0 : selected + 1, ArrowLeft: selected === 0 ? last : selected - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setSelected(next);
    refs.current[next]?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex flex-wrap gap-1 border-b border-rule">
        {tabs.map((t, i) => (
          <button key={t.id} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" id={`${idBase}-tab-${t.id}`} aria-controls={`${idBase}-panel-${t.id}`}
            aria-selected={i === selected} tabIndex={i === selected ? 0 : -1} onClick={() => setSelected(i)}
            className={`min-h-12 rounded-t-control border-b-[3px] px-5 text-lg font-extrabold ${i === selected ? "border-accent text-ink" : "border-transparent text-muted hover:bg-ink/5 hover:text-ink"}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.id} role="tabpanel" id={`${idBase}-panel-${t.id}`} aria-labelledby={`${idBase}-tab-${t.id}`} tabIndex={0} hidden={i !== selected} className="pt-[clamp(2rem,4vw,3rem)]">
          {t.panel}
        </div>
      ))}
    </div>
  );
}
