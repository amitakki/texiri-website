import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { Motion } from "@/components/Motion";
import { SiteFooter } from "@/components/SiteFooter";
import { isProd } from "@/lib/env";
import { hiddenHrefs } from "@/lib/pages";
import { CSR_HREF, csrLive } from "@/lib/photos/readiness";
import { getSetting } from "@/lib/settings/store";
import { SiteSettingsProvider } from "@/components/SiteSettings";
import { METADATA_BASE, organizationJsonLd } from "@/lib/site";
import "./globals.css";

// Self-hosted at build time by next/font — no layout shift, no third-party request.
const archivo = Archivo({ subsets: ["latin"], weight: ["400", "600", "800"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(METADATA_BASE),
  title: { default: "Texiri Solutions — SAP RE-FX, PS & FICO Specialists", template: "%s | Texiri" },
  description: "SAP specialists in RE-FX and lease accounting, Project Systems and Finance (FICO), with an SAP data migration practice built on Syniti ADM / ADMM, SAP BODS and our own 2Klicks tool.",
  // Share images and icons are static files in app/ (opengraph-image.png, twitter-image.png, icon.png, apple-icon.png),
  // rendered by scripts/generate-brand-images.mjs.
  openGraph: { siteName: "Texiri Solutions", type: "website", locale: "en_GB" },
  twitter: { card: "summary_large_image" },
  generator: null,
  // Previews and local builds stay out of search engines; see lib/env.ts.
  robots: isProd ? undefined : { index: false, follow: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={archivo.variable}>
      <body>
        <SiteSettingsProvider value={{ turnstileSiteKey: await getSetting("NEXT_PUBLIC_TURNSTILE_SITE_KEY") }}>
        <SiteHeader hidden={[...hiddenHrefs(), ...((await csrLive()) ? [] : [CSR_HREF])]} />
        <main id="main">{children}</main>
        <SiteFooter />
        <Motion />
        </SiteSettingsProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
      </body>
    </html>
  );
}
