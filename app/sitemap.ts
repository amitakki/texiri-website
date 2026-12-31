import type { MetadataRoute } from "next";
import { caseHref, caseStudies } from "@/lib/case-studies";
import { articles } from "@/lib/insights";
import { isReady } from "@/lib/pages";
import { CSR_HREF, csrReady } from "@/lib/photos/readiness";
import { publishedRoles } from "@/lib/roles/ops";
import { roleHref } from "@/lib/roles/schema";
import { getRoles } from "@/lib/roles/store";
import { SITE_URL } from "@/lib/site";

// Pages once they are ready (see isReady in lib/pages.ts).
const routes: { path: string; priority: number; lastModified?: string }[] = [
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
  ...articles.map((a) => ({ path: a.href, priority: 0.5, lastModified: a.published })),
  { path: "/about/", priority: 0.6 },
  { path: "/about/csr/", priority: 0.4 },
  { path: "/careers/", priority: 0.6 },
  { path: "/careers/apply/", priority: 0.4 },
  { path: "/careers/shambhavi-108/", priority: 0.6 },
  { path: "/ai-community/", priority: 0.5 },
  { path: "/ai-community/join/", priority: 0.4 },
  { path: "/contact/", priority: 0.7 },
  { path: "/legal/privacy/", priority: 0.2 },
  { path: "/legal/cookies/", priority: 0.2 },
  { path: "/legal/terms/", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [csr, rolesDoc] = await Promise.all([csrReady(), getRoles()]);
  // Published roles only (managed on /admin/?tab=jobs); hidden ones redirect to /careers/.
  const roles: typeof routes = publishedRoles(rolesDoc).map((r) => ({ path: roleHref(r), priority: 0.5 }));
  return [...routes.filter((r) => (r.path === CSR_HREF ? csr : isReady(r.path))), ...roles].map(({ path, priority, lastModified }) => ({ url: `${SITE_URL}${path}`, changeFrequency: "monthly", priority, ...(lastModified ? { lastModified } : {}) }));
}
