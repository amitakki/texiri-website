import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { Motion } from "@/components/Motion";
import { SiteFooter } from "@/components/SiteFooter";
import { isProd } from "@/lib/env";
import { hiddenHrefs } from "@/lib/pages";
import { CSR_HREF, csrLive } from "@/lib/photos/readiness";
import { getAnalyticsId, getSetting, getSettings } from "@/lib/settings/store";
import { Analytics } from "@/components/Analytics";
import { SiteSettingsProvider } from "@/components/SiteSettings";
import { jsonLd } from "@/lib/json-ld";
import { METADATA_BASE, organizationJsonLd, webSiteJsonLd } from "@/lib/site";
import "./globals.css";

// Self-hosted at build time by next/font — no layout shift, no third-party request.
const archivo = Archivo({ subsets: ["latin"], weight: ["400", "600", "800"], variable: "--font-archivo", display: "swap" });

const baseMetadata: Metadata = {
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

/** Adds the Search Console and Bing ownership tags from the admin settings; nothing is emitted while they are blank. */
export async function generateMetadata(): Promise<Metadata> {
  const { NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: google, NEXT_PUBLIC_BING_SITE_VERIFICATION: bing } = await getSettings();
  return { ...baseMetadata, verification: { google, other: bing ? { "msvalidate.01": bing } : undefined } };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={archivo.variable}>
      <body>
        <SiteSettingsProvider value={{ turnstileSiteKey: await getSetting("NEXT_PUBLIC_TURNSTILE_SITE_KEY") }}>
        <SiteHeader hidden={[...hiddenHrefs(), ...((await csrLive()) ? [] : [CSR_HREF])]} />
        <main id="main">{children}</main>
        <SiteFooter />
        <Motion />
        {/* Analytics loads only on production, only with a measurement ID, and only after the visitor accepts. */}
        <Analytics gaId={await getAnalyticsId()} />
        </SiteSettingsProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organizationJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(webSiteJsonLd) }} />
      </body>
    </html>
  );
}
