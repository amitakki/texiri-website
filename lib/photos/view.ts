import type { CsrEvent, PhotoManifest } from "./schema";

/** True once at least one real (not example) CSR event is visible. Until then /about/csr/ stays hidden on production. */
export function hasRealCsrEvent(m: Pick<PhotoManifest, "csrEvents">) {
  return m.csrEvents.some((e) => !e.placeholder && !e.hidden);
}

/**
 * CSR events for the public pages, newest first. The example events are only listed while there is no real one,
 * so they never appear next to real events.
 */
export function listedCsrEvents(m: Pick<PhotoManifest, "csrEvents">): CsrEvent[] {
  const visible = m.csrEvents.filter((e) => !e.hidden);
  const real = visible.filter((e) => !e.placeholder);
  if (real.length === 0) return visible;
  return [...real].sort((a, b) => b.date.localeCompare(a.date));
}
