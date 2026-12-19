import { isProd } from "./env";
import { articles } from "./insights";

// Interim pages (app/[...slug]) were removed in Dec 2026 once every route had a dedicated page: the AI sub-pages were
// merged into /ai/, the Community events and learning-path stubs into /ai-community/ (X9), and /insights/ became a
// dedicated page. Merged URLs redirect in next.config.ts.

/**
 * Pages that still hold placeholder content are shown while the site is being reviewed (local and preview builds),
 * and hidden on the production deployment (NEXT_PUBLIC_SITE_ENV=production). Set NEXT_PUBLIC_SHOW_UNFINISHED to
 * "true" or "false" to override either default. It is read at build time, so changing it needs a new build.
 * Menus, the footer, cards and diagram links drop every page that is not `ready` while this is false.
 */
const flag = process.env.NEXT_PUBLIC_SHOW_UNFINISHED?.trim().toLowerCase();
export const SHOW_UNFINISHED = flag === "true" ? true : flag === "false" ? false : !isProd;

/**
 * Pages whose content is not signed off yet.
 * /about/csr/ depends on the photo manifest and is checked asynchronously instead: lib/photos/readiness.ts.
 */
const dedicatedReady: Record<string, boolean> = {
  // Articles go live once signed off (`ready` in lib/insights.ts), and the index with its first article.
  ...Object.fromEntries(articles.map((a) => [a.href, a.ready])),
  "/insights/": articles.some((a) => a.ready),
};

/**
 * True once a page has real content: every page except those in `dedicatedReady` that are not ready yet.
 * Any `#section` or `?query` is ignored, so a link to part of a page follows the page.
 */
export function isReady(href: string): boolean {
  const path = href.split(/[?#]/)[0];
  return dedicatedReady[path] ?? true;
}

/** True for ready pages, and for every page while unfinished pages are shown. */
export function isLive(href: string): boolean {
  return isReady(href) || SHOW_UNFINISHED;
}

/** Pages to hide right now. Passed from the server layout to the client header. */
export function hiddenHrefs(): string[] {
  return Object.keys(dedicatedReady).filter((h) => !isLive(h));
}
