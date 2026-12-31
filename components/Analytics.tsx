"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useState } from "react";

const KEY = "texiri-analytics-consent";
const OPEN_EVENT = "texiri:cookie-settings";
type Choice = "granted" | "denied";

/** Opens the consent banner again (the footer's "Cookie settings" button). */
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_EVENT));

// Reading or writing localStorage throws when the browser blocks site storage. The visitor is then asked on each visit.
function readChoice(): string | null {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
function saveChoice(value: Choice) {
  try { localStorage.setItem(KEY, value); } catch {}
}

/** Removes the _ga cookies, which Google sets on the widest domain it can (.texiri.com). */
function clearAnalyticsCookies() {
  const host = location.hostname;
  const domains = ["", host, `.${host}`, `.${host.replace(/^www\./, "")}`];
  for (const name of document.cookie.split("; ").map((c) => c.split("=")[0]).filter((n) => /^_ga(_|$)/.test(n)))
    for (const d of domains) document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
}

/**
 * Google Analytics 4, with consent. Nothing from Google loads, and no cookie is set, until the visitor chooses
 * "Accept analytics". Renders nothing without a measurement ID (/admin/ → Settings, production only) and
 * nothing on the admin pages. The choice is kept in localStorage and can be changed from the footer.
 */
export function Analytics({ gaId }: { gaId?: string }) {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!gaId) return;
    const saved = readChoice();
    if (saved === "granted" || saved === "denied") setChoice(saved);
    else setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, [gaId]);

  if (!gaId || pathname.startsWith("/admin")) return null;

  const decide = (value: Choice) => {
    saveChoice(value);
    // Google's own off switch: stops a page that is already measuring, and starts it again after a change of mind.
    (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = value === "denied";
    if (value === "denied") clearAnalyticsCookies();
    setChoice(value);
    setOpen(false);
  };

  return (
    <>
      {choice === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {open && (
        <div role="dialog" aria-label="Cookie settings" className="surface-dark fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-card border border-on-navy/25 bg-navy-900 px-4 py-3 text-on-navy shadow-2xl sm:flex sm:items-center sm:gap-6 sm:px-6 sm:py-4">
          <p className="m-0 text-sm sm:flex-1 sm:text-[15px]">
            May we use Google Analytics cookies to see which pages are useful?{" "}
            <a href="/legal/cookies/" className="font-semibold text-accent underline">Cookie Policy</a>
          </p>
          <div className="mt-2.5 flex shrink-0 gap-3 sm:mt-0">
            <button type="button" onClick={() => decide("granted")} className="min-h-11 rounded-control bg-accent px-5 font-extrabold text-navy-900">Accept analytics</button>
            <button type="button" onClick={() => decide("denied")} className="min-h-11 rounded-control border border-on-navy/50 px-5 font-extrabold">Decline</button>
          </div>
        </div>
      )}
    </>
  );
}
