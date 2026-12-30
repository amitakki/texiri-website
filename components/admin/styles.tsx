import type { ReactNode } from "react";

/** Shared look of the admin pages: the same cards, corners, fields and buttons as the public site (app/globals.css). */
const fieldBase = "rounded-control border border-ink/50 bg-field font-normal text-ink hover:border-ink focus-visible:border-accent-700 aria-[invalid=true]:border-accent-700 disabled:opacity-50";
export const field = `min-h-11 px-3 ${fieldBase}`;
/** For the many small fields on photo cards. */
export const smallField = `min-h-10 px-2.5 ${fieldBase}`;

const buttonBase = "inline-flex items-center whitespace-nowrap rounded-control font-extrabold disabled:cursor-not-allowed disabled:opacity-40";
export const primaryButton = `${buttonBase} min-h-12 bg-accent px-4 sm:px-5 text-ink no-underline enabled:hover:bg-accent-600`;
export const secondaryButton = `${buttonBase} min-h-11 border-2 border-ink px-4 enabled:hover:bg-ink/5`;
export const onNavyButton = `${buttonBase} min-h-12 border-2 border-on-navy px-4 sm:px-5 text-on-navy no-underline enabled:hover:bg-navy-700`;
export const smallButton = `${buttonBase} min-h-10 border-2 border-ink px-3 text-sm enabled:hover:bg-ink/5`;

export const chip = "rounded-chip px-2 py-0.5 text-xs font-bold uppercase tracking-[0.04em]";
export const sectionTitle = "text-[clamp(1.5rem,2.6vw,2rem)]";

/** The bar fixed to the bottom of the screen with the Publish or Save button. */
export const saveBar = "surface-dark fixed inset-x-0 bottom-0 z-40 rounded-t-card bg-navy-900 text-on-navy shadow-[0_-8px_24px_-12px_rgb(15_26_46/0.45)]";

export function Note({ children, tone = "info", role }: { children: ReactNode; tone?: "info" | "error"; role?: "alert" }) {
  return <p role={role} className={`m-0 rounded-control border px-4 py-3 ${tone === "error" ? "border-accent-700/50 bg-accent-100" : "border-hairline bg-field"}`}>{children}</p>;
}
