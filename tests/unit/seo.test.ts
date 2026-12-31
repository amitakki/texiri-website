import { afterEach, describe, expect, it, vi } from "vitest";
import { defaultRolesDoc } from "@/lib/roles/defaults";
import type { Role } from "@/lib/roles/schema";
import { clip, DESCRIPTION_MAX, DESCRIPTION_MIN, roleMetadata, TITLE_MAX } from "@/lib/seo";

const role = (over: Partial<Role>): Role => ({ ...defaultRolesDoc.roles[0], ...over });

describe("clip", () => {
  it("leaves short text alone and cuts long text at a word", () => {
    expect(clip("RE-FX lead", 10)).toBe("RE-FX lead");
    expect(clip("RE-FX lead, Pune", 13)).toBe("RE-FX lead…");
    expect(clip("x".repeat(30), 10)).toHaveLength(10);
  });
});

describe("job page metadata", () => {
  const check = (roles: Role[]) => {
    const all = [...roleMetadata(roles).values()];
    expect(all).toHaveLength(roles.length);
    for (const m of all) {
      expect(m.title.length, m.title).toBeLessThanOrEqual(TITLE_MAX);
      expect(m.description.length, m.description).toBeLessThanOrEqual(DESCRIPTION_MAX);
      expect(m.description.length, m.description).toBeGreaterThanOrEqual(DESCRIPTION_MIN);
    }
    expect(new Set(all.map((m) => m.title)).size).toBe(all.length);
    expect(new Set(all.map((m) => m.description)).size).toBe(all.length);
    return all;
  };

  it("tells the same role in two cities apart", () => {
    const all = check([
      role({ slug: "a", title: "RE-FX Consultant", locations: ["vijayapura"], summary: "Same summary." }),
      role({ slug: "b", title: "RE-FX Consultant", locations: ["navi-mumbai"], summary: "Same summary." }),
    ]);
    expect(all.map((m) => m.title)).toEqual(["RE-FX Consultant, Vijayapura", "RE-FX Consultant, Navi Mumbai"]);
  });

  it("copes with the longest and with identical roles", () => {
    const long = { title: "Senior consultant ".repeat(6).slice(0, 100).trim(), summary: "Lead projects for clients. ".repeat(15).trim() };
    check([
      role({ slug: "a", ...long, locations: ["vijayapura"] }),
      role({ slug: "b", ...long, locations: ["navi-mumbai"] }),
      role({ slug: "c", ...long, locations: ["navi-mumbai"] }),
      role({ slug: "d", ...long, locations: ["navi-mumbai"] }),
    ]);
  });

  it("covers the built-in roles", () => void check(defaultRolesDoc.roles));
});

// The first import of the config is slow on a busy machine, hence the timeout.
describe("production-only rules", { timeout: 30_000 }, () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });
  const load = async (env: string) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_ENV", env);
    vi.resetModules();
    const [{ default: robots }, { default: config }] = await Promise.all([import("@/app/robots"), import("@/next.config")]);
    return { robots: robots(), redirects: await config.redirects!() };
  };

  it("robots.txt opens production, lists the sitemap and doesn't hide the admin's noindex", async () => {
    const { robots } = await load("production");
    expect(robots.rules).toEqual({ userAgent: "*", allow: "/" });
    expect(robots.sitemap).toMatch(/\/sitemap\.xml$/);
  });

  it("robots.txt closes previews, which also have no host redirect", async () => {
    const { robots, redirects } = await load("preview");
    expect(robots.rules).toEqual({ userAgent: "*", disallow: "/" });
    expect(redirects.some((r) => r.has)).toBe(false);
  });

  it("the bare domain reaches www in one step, moved pages included", async () => {
    const { redirects } = await load("production");
    const bare = redirects.filter((r) => r.has?.some((h) => h.type === "host" && h.value === "texiri.com"));
    expect(bare.find((r) => r.source === "/services/single-service/")?.destination).toBe("https://www.texiri.com/sap/re-fx/");
    expect(bare.at(-1)?.destination).toBe("https://www.texiri.com/:path*/");
    // First match wins, so these must come before the same rules for www.
    expect(redirects.slice(0, bare.length)).toEqual(bare);
  });
});
