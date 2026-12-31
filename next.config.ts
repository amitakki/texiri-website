import type { NextConfig } from "next";

// Mirrors lib/env.ts: only the production deployment may be indexed.
const isProd = process.env.NEXT_PUBLIC_SITE_ENV === "production";
const isDev = process.env.NODE_ENV === "development";
// Vercel's preview toolbar (comments, feedback) loads from vercel.live on preview deployments.
const vercelLive = process.env.VERCEL_ENV === "preview" ? " https://vercel.live wss://ws-us3.pusher.com" : "";
const turnstile = "https://challenges.cloudflare.com";

// Google Analytics 4 (components/Analytics.tsx). Always allowed on production, because the measurement ID can be saved on
// /admin/ after the build, while these headers are fixed at build time. Nothing loads without an ID and consent.
const ga = isProd;
const gaScript = ga ? " https://www.googletagmanager.com" : "";
const gaConnect = ga ? " https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com" : "";
const gaImg = ga ? " https://*.google-analytics.com https://www.googletagmanager.com" : "";

const blobHost = "https://*.public.blob.vercel-storage.com";

// Static pages can't carry per-request nonces, so inline scripts (Next's hydration data, JSON-LD) need 'unsafe-inline'.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${turnstile}${gaScript}${vercelLive}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${gaImg}${vercelLive}`,
  "font-src 'self' data:",
  `connect-src 'self' ${turnstile}${gaConnect}${isDev ? " ws:" : ""}${vercelLive}`,
  `frame-src ${turnstile}${vercelLive}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

// The photo admin (/admin/) also shows Blob photos directly, uploads straight to Vercel Blob, and converts HEIC with
// a WebAssembly worker (heic-to/csp). Only these pages get the wider policy.
const adminCsp = csp
  // Analytics never runs on the admin pages.
  .replace(gaScript, "").replace(gaConnect, "").replace(gaImg, "")
  .replace("script-src 'self' 'unsafe-inline'", "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'")
  .replace("img-src 'self' data: blob:", `img-src 'self' data: blob: ${blobHost}`)
  .replace("connect-src 'self'", `connect-src 'self' https://vercel.com https://*.blob.vercel-storage.com`)
  .concat("; worker-src 'self' blob:");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Add includeSubDomains (and consider preload) once every texiri.com subdomain is HTTPS-only.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
];

const config: NextConfig = {
  poweredByHeader: false,
  // Optional: build to another folder (e.g. NEXT_DIST_DIR=.next-e2e for `next build` and `next start`), so a
  // production build for the e2e tests isn't overwritten by a running `npm run dev`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  trailingSlash: true,
  // Job applications carry the CV (up to 4 MB, lib/jobs.ts). Vercel itself caps a request at 4.5 MB.
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
  // Photos uploaded on /admin/ are stored in Vercel Blob; next/image resizes them like local images.
  images: { remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com", pathname: "/photos/**" }] },
  async headers() {
    const headers = isProd ? securityHeaders : [...securityHeaders, { key: "X-Robots-Tag", value: "noindex, nofollow" }];
    // Later entries override earlier ones for the same header key.
    const admin = [
      { key: "Content-Security-Policy", value: adminCsp },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "Cache-Control", value: "no-store" },
    ];
    return [{ source: "/:path*", headers }, { source: "/admin", headers: admin }, { source: "/admin/:path*", headers: admin }];
  },
  // 301 map. Every old URL goes straight to its final page (no chains). Fragments (#eam, #finance) never reach the
  // server, so /sap/re-fx/ forwards the old /sap/consulting/#… anchors itself (components/HashForward.tsx).
  async redirects() {
    const moved = [
      // Old WordPress site.
      ["/services/single-service/", "/sap/re-fx/"],
      ["/services/managed-services/", "/sap/support/"],
      ["/services/data-migration/", "/migration/"],
      ["/mobility-solutions/", "/"],
      ["/sap/mobility/", "/"],
      ["/2klicks-create/", "/2klicks/"],
      ["/about/2klicks-update/", "/2klicks/"],
      ["/texiri-ai-community/", "/ai-community/"],
      ["/shambhavi-108/", "/careers/shambhavi-108/"],
      ["/services/careers/", "/careers/"],
      ["/about/team/", "/about/#leadership"],
      ["/about/contact/", "/contact/"],
      ["/services/", "/"],
      ["/home/footer/", "/"],
      // 2Klicks Create and Update merged into one page (Nov 2026).
      ["/2klicks/create/", "/2klicks/"],
      ["/2klicks/update/", "/2klicks/"],
      // The Community events and learning-path stubs became sections of the Community page (Nov 2026).
      ["/ai-community/events/", "/ai-community/#events"],
      ["/ai-community/learning-paths/", "/ai-community/#paths"],
      // Specialist repositioning (founder brief, Dec 2026): 4 SAP pillars, industries and AI Services replaced.
      ["/sap/", "/"],
      ["/sap/consulting/", "/sap/re-fx/"],
      ["/sap/integration/", "/sap/support/"],
      ["/sap/btp/", "/sap/support/"],
      ["/sap/managed-services/", "/sap/support/"],
      ["/sap/data-migration/", "/migration/"],
      ["/ai-services/", "/ai/"],
      ["/ai-services/strategy-readiness/", "/ai/"],
      ["/ai-services/generative-ai/", "/ai/"],
      ["/ai-services/machine-learning/", "/ai/"],
      ["/ai-services/mlops-governance/", "/ai/"],
      ["/industries/", "/case-studies/"],
      ["/about/leadership/", "/about/#leadership"],
      ["/insights/first-ai-use-case/", "/ai/"],
    ].map(([source, destination]) => ({ source, destination, permanent: true }))
      // Demo requests live in the form on the 2Klicks page.
      .concat({ source: "/2klicks/demo/", destination: "/2klicks/#demo", permanent: false });
    if (!isProd) return moved;
    // Production: the bare domain forwards to the canonical www host (also set up in the Vercel domain settings), in
    // one step. Moved pages go straight to their new address, files keep their name, and pages keep the final slash.
    const www = "https://www.texiri.com";
    const has = [{ type: "host" as const, value: "texiri.com" }];
    return [
      ...moved.map((r) => ({ ...r, has, destination: `${www}${r.destination}` })),
      { source: "/:path*/:file([^/]+\\.[^/]+)", has, destination: `${www}/:path*/:file`, permanent: true },
      { source: "/:path*", has, destination: `${www}/:path*/`, permanent: true },
      ...moved,
    ];
  },
};

export default config;
