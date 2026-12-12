"use client";

import { useEffect } from "react";

/**
 * Forwards old in-page anchors to their new pages. /sap/consulting/ redirects to /sap/re-fx/ on the server, but the
 * browser keeps the #fragment (it is never sent to the server), so /sap/consulting/#eam arrives here as /sap/re-fx/#eam.
 */
export function HashForward({ map }: { map: Record<string, string> }) {
  useEffect(() => {
    const to = map[window.location.hash.slice(1)];
    if (to) window.location.replace(to);
  }, [map]);
  return null;
}
