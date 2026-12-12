import type { NextConfig } from "next";

// Mirrors lib/env.ts: only the production deployment may be indexed.
const isProd = process.env.NEXT_PUBLIC_SITE_ENV === "production";
const isDev = process.env.NODE_ENV === "development";
// Vercel's preview toolbar (comments, feedback) loads from vercel.live on preview deployments.
const vercelLive = process.env.VERCEL_ENV === "preview" ? " https://vercel.live wss://ws-us3.pusher.com" : "";
const turnstile = "https://challenges.cloudflare.com";

// Static pages can't carry per-request nonces, so inline scripts (Next's hydration data, JSON-LD) need 'unsafe-inline'.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${turnstile}${vercelLive}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${vercelLive}`,
  "font-src 'self' data:",
  `connect-src 'self' ${turnstile}${isDev ? " ws:" : ""}${vercelLive}`,
  `frame-src ${turnstile}${vercelLive}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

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
  trailingSlash: true,
  async headers() {
    const headers = isProd ? securityHeaders : [...securityHeaders, { key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [{ source: "/:path*", headers }];
  },
  // 301 map. Every old URL goes straight to its final page (no chains). Fragments (#eam, #finance) never reach the
  // server, so /sap/re-fx/ forwards the old /sap/consulting/#… anchors itself (components/HashForward.tsx).
  async redirects() {
    return [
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
  },
};

export default config;
