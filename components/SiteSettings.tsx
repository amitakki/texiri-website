"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * Public settings the browser needs, passed down from the server layout. They come from the admin settings
 * (/admin/?tab=settings) at runtime, so changing one doesn't need a new deployment.
 */
type PublicSettings = { turnstileSiteKey?: string };

const Ctx = createContext<PublicSettings>({});

export function SiteSettingsProvider({ value, children }: { value: PublicSettings; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const usePublicSettings = () => useContext(Ctx);
