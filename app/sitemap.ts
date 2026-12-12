import type { MetadataRoute } from "next";
import { caseHref, caseStudies } from "@/lib/case-studies";
import { articles } from "@/lib/insights";
import { interimPages, isReady } from "@/lib/pages";
import { SITE_URL } from "@/lib/site";

// Dedicated pages once they are ready (see isReady), plus interim pages (app/[...slug]) once marked `ready` in lib/pages.ts.
const routes: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/sap/re-fx/", priority: 0.9 },
  { path: "/sap/project-systems/", priority: 0.9 },
  { path: "/sap/fico/", priority: 0.9 },
  { path: "/sap/support/", priority: 0.8 },
  { path: "/migration/", priority: 0.9 },
  { path: "/2klicks/", priority: 0.8 },
  { path: "/ai/", priority: 0.8 },
  { path: "/case-studies/", priority: 0.7 },
  // Unlisted case studies (the oil & gas one) stay reachable but out of the sitemap.
  ...caseStudies.filter((c) => c.listed).map((c) => ({ path: caseHref(c), priority: 0.6 })),
  { path: "/insights/", priority: 0.6 },
  ...articles.map((a) => ({ path: a.href, priority: 0.5 })),
  { path: "/about/", priority: 0.6 },
  { path: "/about/csr/", priority: 0.4 },
  { path: "/careers/", priority: 0.6 },
  { path: "/careers/shambhavi-108/", priority: 0.6 },
  { path: "/ai-community/", priority: 0.5 },
  { path: "/ai-community/join/", priority: 0.4 },
  { path: "/contact/", priority: 0.7 },
  { path: "/legal/privacy/", priority: 0.2 },
  { path: "/legal/cookies/", priority: 0.2 },
  { path: "/legal/terms/", priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const ready = Object.entries(interimPages).filter(([, p]) => p.ready === true).map(([path]) => ({ path, priority: 0.5 }));
  return [...routes.filter((r) => isReady(r.path)), ...ready].map(({ path, priority }) => ({ url: `${SITE_URL}${path}`, changeFrequency: "monthly", priority }));
}
