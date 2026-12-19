import { describe, expect, it } from "vitest";
import { defaultRolesDoc } from "@/lib/roles/defaults";
import { descriptionText, parseDescription } from "@/lib/roles/description";
import { addTeam, deleteRole, deleteTeam, parseRoleForm, publishedRoles, renameTeam, setPublished, upsertRole } from "@/lib/roles/ops";
import { formatLocations, rolesDocSchema, slugify, uniqueSlug, type RoleInput, type RolesDoc } from "@/lib/roles/schema";

const input: RoleInput = {
  title: "SAP RE-FX Lead", teamId: "sap", locations: ["vijayapura"], exp: "8+ years", skills: "RE-FX", summary: "Lead RE-FX projects.",
  employmentType: "full-time", openings: 2, closingDate: "2027-01-31", description: "", published: true,
};
let n = 0;
const opts = { today: "2026-12-19", newId: () => `id-${++n}` };
const ok = (r: ReturnType<typeof upsertRole>): RolesDoc => {
  if (!r.ok) throw new Error(r.error);
  return r.doc;
};

/** A FormData-like object for parseRoleForm. */
function form(values: Record<string, string | string[]>) {
  return {
    get: (k: string) => (Array.isArray(values[k]) ? values[k][0] : values[k]) ?? null,
    getAll: (k: string) => (values[k] === undefined ? [] : ([] as string[]).concat(values[k])),
  };
}

describe("roles document", () => {
  it("the built-in roles validate and are all published", () => {
    expect(() => rolesDocSchema.parse(defaultRolesDoc)).not.toThrow();
    expect(publishedRoles(defaultRolesDoc)).toHaveLength(6);
  });

  it("rejects duplicate slugs and unknown teams", () => {
    const [a] = defaultRolesDoc.roles;
    expect(rolesDocSchema.safeParse({ ...defaultRolesDoc, roles: [a, { ...a, id: "other" }] }).success).toBe(false);
    expect(rolesDocSchema.safeParse({ ...defaultRolesDoc, roles: [{ ...a, teamId: "nope" }] }).success).toBe(false);
  });
});

describe("slugs", () => {
  it("makes URL-safe slugs and avoids taken ones", () => {
    expect(slugify("ABAP Developer (RE-FX / PS / FI)")).toBe("abap-developer-re-fx-ps-fi");
    expect(slugify("Ingénieur — données")).toBe("ingenieur-donnees");
    expect(slugify("!!!")).toBe("role");
    expect(uniqueSlug("PS Consultant", ["ps-consultant", "ps-consultant-2"])).toBe("ps-consultant-3");
  });
});

describe("role changes", () => {
  it("adds a role posted today, first in the newest-first list", () => {
    const doc = ok(upsertRole(defaultRolesDoc, null, input, opts));
    const first = publishedRoles(doc)[0];
    expect(first).toMatchObject({ title: "SAP RE-FX Lead", slug: "sap-re-fx-lead", postedAt: "2026-12-19" });
    expect(() => rolesDocSchema.parse(doc)).not.toThrow();
  });

  it("gives a clashing title a unique slug", () => {
    const doc = ok(upsertRole(defaultRolesDoc, null, { ...input, title: "PS Consultant" }, opts));
    expect(doc.roles[0].slug).toBe("ps-consultant-2");
  });

  it("changes the slug when the title changes, and keeps it otherwise", () => {
    const role = defaultRolesDoc.roles[0];
    const same = ok(upsertRole(defaultRolesDoc, role.id, { ...input, title: role.title, teamId: role.teamId }, opts));
    expect(same.roles[0].slug).toBe(role.slug);
    expect(same.roles[0].postedAt).toBe(role.postedAt);
    const renamed = ok(upsertRole(defaultRolesDoc, role.id, { ...input, title: "Senior RE-FX Consultant" }, opts));
    expect(renamed.roles[0].slug).toBe("senior-re-fx-consultant");
  });

  it("refuses an unknown team or a missing role", () => {
    expect(upsertRole(defaultRolesDoc, null, { ...input, teamId: "nope" }, opts).ok).toBe(false);
    expect(upsertRole(defaultRolesDoc, "nope", input, opts).ok).toBe(false);
  });

  it("hides, shows and deletes", () => {
    const id = defaultRolesDoc.roles[0].id;
    const hidden = setPublished(defaultRolesDoc, id, false);
    if (!hidden.ok) throw new Error();
    expect(publishedRoles(hidden.doc).map((r) => r.id)).not.toContain(id);
    expect(hidden.doc.roles).toHaveLength(6);
    const deleted = deleteRole(defaultRolesDoc, id);
    if (!deleted.ok) throw new Error();
    expect(deleted.doc.roles.map((r) => r.id)).not.toContain(id);
  });

  it("sorts newest first and keeps the stored order for ties", () => {
    const doc = { ...defaultRolesDoc, roles: defaultRolesDoc.roles.map((r, i) => (i === 3 ? { ...r, postedAt: "2026-12-18" } : r)) };
    const order = publishedRoles(doc).map((r) => r.id);
    expect(order[0]).toBe(defaultRolesDoc.roles[3].id);
    expect(order.slice(1)).toEqual(defaultRolesDoc.roles.filter((_, i) => i !== 3).map((r) => r.id));
  });
});

describe("teams", () => {
  it("adds and renames, refusing duplicate names", () => {
    const added = addTeam(defaultRolesDoc, "Basis", () => "basis");
    if (!added.ok) throw new Error();
    expect(added.doc.teams.map((t) => t.name)).toContain("Basis");
    expect(addTeam(defaultRolesDoc, "sap", () => "x").ok).toBe(false);
    expect(renameTeam(defaultRolesDoc, "ai", "  ").ok).toBe(false);
    const renamed = renameTeam(defaultRolesDoc, "ai", "AI & Data");
    if (!renamed.ok) throw new Error();
    expect(renamed.doc.teams.find((t) => t.id === "ai")?.name).toBe("AI & Data");
  });

  it("won't delete a team in use, and names the roles using it", () => {
    const r = deleteTeam(defaultRolesDoc, "migration");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("Data Migration Consultant (Syniti ADM / SAP BODS)");
    const unused = addTeam(defaultRolesDoc, "Basis", () => "basis");
    if (!unused.ok) throw new Error();
    expect(deleteTeam(unused.doc, "basis").ok).toBe(true);
  });
});

describe("role form", () => {
  const base = { title: "PS Lead", teamId: "sap", locations: ["navi-mumbai", "vijayapura"], exp: "5+ years", skills: "PS", summary: "Lead PS.", employmentType: "contract", openings: "", closingDate: "", description: "a\r\nb", published: "on" };

  it("reads optional fields as empty, keeps location order and normalises line ends", () => {
    const r = parseRoleForm(form(base));
    expect(r.ok && r.input).toMatchObject({ openings: null, closingDate: null, locations: ["vijayapura", "navi-mumbai"], description: "a\nb", published: true });
  });

  it("reports each problem against its field", () => {
    const r = parseRoleForm(form({ ...base, title: "", locations: [], openings: "0", closingDate: "2026-02-30", employmentType: "x" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["closingDate", "employmentType", "locations", "openings", "title"]);
  });
});

describe("description and locations", () => {
  it("turns blank lines into paragraphs and dashes into bullets", () => {
    const blocks = parseDescription("You will lead.\nAcross India.\n\nYou bring:\n- RE-FX\n  and FI-AA\n- IFRS 16\n\n<b>not html</b>");
    expect(blocks).toEqual([
      { kind: "p", text: "You will lead. Across India." },
      { kind: "p", text: "You bring:" },
      { kind: "ul", items: ["RE-FX and FI-AA", "IFRS 16"] },
      { kind: "p", text: "<b>not html</b>" },
    ]);
    expect(descriptionText(blocks)).toContain("• IFRS 16");
  });

  it("lists locations naturally", () => {
    expect(formatLocations(["vijayapura"])).toBe("Vijayapura");
    expect(formatLocations(["vijayapura", "navi-mumbai"])).toBe("Vijayapura or Navi Mumbai");
    expect(formatLocations(["vijayapura", "navi-mumbai", "remote"])).toBe("Vijayapura, Navi Mumbai or Remote");
  });
});
