"use client";

import { openCookieSettings } from "./Analytics";

/** Footer link that re-opens the analytics consent banner. Only rendered when analytics is configured. */
export function CookieSettingsButton({ className = "" }: { className?: string }) {
  return <button type="button" onClick={openCookieSettings} className={className}>Cookie settings</button>;
}
