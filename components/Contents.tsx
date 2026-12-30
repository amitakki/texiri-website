import { Plus } from "lucide-react";

type Item = { id: string; title: string };

function List({ items, className = "" }: { items: Item[]; className?: string }) {
  return (
    <ol className={`m-0 list-none p-0 text-[15px] ${className}`}>
      {items.map((s, i) => (
        <li key={s.id}>
          <a href={`#${s.id}`} className="flex min-h-11 items-baseline gap-2.5 py-2 no-underline">
            <span className="w-5 flex-none text-sm font-extrabold text-accent-700">{String(i + 1).padStart(2, "0")}</span>{s.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

const heading = "text-xs font-semibold uppercase tracking-[0.1em] text-muted";
const layouts = {
  /** A row of links across the page (articles). */
  row: { fold: "md:hidden", open: "max-md:hidden", list: "gap-x-8 md:grid md:grid-cols-2 lg:grid-cols-3" },
  /** One column beside the text (legal pages). */
  side: { fold: "lg:hidden", open: "max-lg:hidden", list: "" },
} as const;

/** "On this page" links. Closed on small screens, where a long list would push the text down; no JavaScript needed. */
export function Contents({ items, layout, className = "" }: { items: Item[]; layout: keyof typeof layouts; className?: string }) {
  const l = layouts[layout];
  return (
    <nav aria-label="On this page" className={`card px-5 ${className}`}>
      <details className={`group ${l.fold}`}>
        <summary className="flex min-h-14 items-center justify-between gap-4">
          <span className={heading}>On this page</span>
          <Plus aria-hidden className="size-5 flex-none transition-transform group-open:rotate-45" />
        </summary>
        <List items={items} className="pb-4" />
      </details>
      <div className={`py-5 ${l.open}`}>
        <span className={`mb-2 block ${heading}`}>On this page</span>
        <List items={items} className={l.list} />
      </div>
    </nav>
  );
}
