import { describe, expect, it } from "vitest";
import { defaultManifest } from "@/lib/photos/defaults";
import { LIMITS, isBelowMinimum } from "@/lib/photos/limits";
import { migrateManifest } from "@/lib/photos/migrate";
import * as ops from "@/lib/photos/ops";
import { csrDisplayPhotos, formatEventDate, manifestProblems, manifestSchema, realCount, setDisplayPhotos, type CsrEvent, type Photo, type PhotoManifest, type PhotoSet } from "@/lib/photos/schema";
import { hasRealCsrEvent, listedCsrEvents } from "@/lib/photos/view";

let n = 0;
const photo = (extra: Partial<Photo> = {}): Photo => ({ id: `p${++n}`, src: `/uploads/life-${n}.webp`, width: 2400, height: 1800, alt: "Colleagues at the office", caption: "At the office", consent: true, ...extra });
const photos = (count: number) => Array.from({ length: count }, () => photo());
/** A photo as it sits in a set: no caption or alt text of its own. */
const plain = (extra: Partial<Photo> = {}) => photo({ caption: "", alt: "", ...extra });
const withPhotos = (s: PhotoSet, count: number): PhotoSet => ({ ...s, photos: Array.from({ length: count }, () => plain()) });
const real = (overrides: Partial<PhotoManifest> = {}): PhotoManifest => ({
  ...defaultManifest,
  life: defaultManifest.life.map((s) => withPhotos(s, 2)),
  office: withPhotos(defaultManifest.office, 1),
  learners: withPhotos(defaultManifest.learners, 1),
  ...overrides,
});
const event = (extra: Partial<CsrEvent> = {}): CsrEvent => ({ id: `e${++n}`, title: "Tree planting", date: "2026-08-15", place: "Vijayapura", summary: "We planted trees.", hidden: false, photos: photos(3), ...extra });

describe("photo manifest limits", () => {
  it("accepts the built-in defaults and a fully real manifest", () => {
    expect(manifestSchema.safeParse(defaultManifest).success).toBe(true);
    expect(manifestProblems(real())).toEqual([]);
  });

  it("has exactly six Life at Texiri slots", () => {
    expect(defaultManifest.life).toHaveLength(LIMITS.lifeSlots);
    expect(manifestProblems(real({ life: real().life.slice(0, 5) }))).toEqual([expect.stringContaining("exactly 6 slots")]);
  });

  it("allows 1 to 4 photos per set", () => {
    const m = real();
    expect(manifestProblems({ ...m, office: withPhotos(m.office, 4) })).toEqual([]);
    expect(manifestProblems({ ...m, office: withPhotos(m.office, 5) })).toEqual([expect.stringContaining("At most 4")]);
    expect(manifestProblems({ ...m, office: withPhotos(m.office, 0) })).toEqual([expect.stringContaining("at least 1")]);
  });

  it("requires a caption on every set and consent on every photo in it", () => {
    const m = real();
    const life = [...m.life];
    life[1] = { ...life[1], caption: " " };
    expect(manifestProblems({ ...m, life })).toEqual([expect.stringContaining("Caption is missing")]);
    life[1] = { ...m.life[1], photos: [plain(), plain({ consent: false })] };
    expect(manifestProblems({ ...m, life })).toEqual(['Life at Texiri, "Festival celebrations", photo 2: Consent isn\'t confirmed']);
    expect(manifestProblems({ ...m, learners: { ...m.learners, photos: [plain({ consent: false })] } })).toEqual(["Shambhavi 108, photo 1: Consent isn't confirmed"]);
  });

  it("allows 3 to 9 photos in a visible CSR event", () => {
    expect(manifestProblems(real({ csrEvents: [event({ photos: photos(2) })] }))).toEqual([expect.stringContaining("at least 3")]);
    expect(manifestProblems(real({ csrEvents: [event({ photos: photos(10) })] }))).toEqual([expect.stringContaining("at most 9")]);
    expect(manifestProblems(real({ csrEvents: [event({ photos: photos(9) })] }))).toEqual([]);
  });

  it("lets a hidden event be incomplete", () => {
    expect(manifestProblems(real({ csrEvents: [event({ hidden: true, photos: photos(1) })] }))).toEqual([]);
  });

  it("requires a caption, alt text and consent on portraits", () => {
    expect(manifestProblems(real({ founder: photo({ alt: "" }) }))).toEqual([expect.stringContaining("alt text")]);
    expect(manifestProblems(real({ founder: photo({ consent: false }) }))).toEqual([expect.stringContaining("Consent")]);
  });

  it("requires a date on real CSR events", () => {
    expect(manifestProblems(real({ csrEvents: [event({ date: "" })] }))).toEqual([expect.stringContaining("Date is missing")]);
  });
});

describe("photo set edits", () => {
  const office = () => defaultManifest.office.id;

  it("replaces the placeholder with the first uploads, without captions of their own", () => {
    const d = ops.addSetPhotos(defaultManifest, office(), photos(2));
    expect(d.office.photos).toHaveLength(2);
    expect(d.office.photos.some((p) => p.placeholder)).toBe(false);
    expect(d.office.photos.every((p) => p.caption === "" && p.alt === "")).toBe(true);
    expect(d.office.caption).toBe("The Vijayapura office");
  });

  it("refuses a 5th photo in a set", () => {
    const d = ops.addSetPhotos(defaultManifest, office(), photos(4));
    expect(ops.setRoom(d.office)).toBe(0);
    expect(() => ops.addSetPhotos(d, office(), photos(1))).toThrow(ops.LimitError);
    expect(() => ops.addSetPhotos(defaultManifest, office(), photos(5))).toThrow(ops.LimitError);
  });

  it("adds to one Life at Texiri slot only", () => {
    const slot = defaultManifest.life[2];
    const d = ops.addSetPhotos(defaultManifest, slot.id, photos(3));
    expect(realCount(d.life[2])).toBe(3);
    expect(d.life.filter((s) => s.id !== slot.id).every((s) => s.photos[0].placeholder)).toBe(true);
  });

  it("replaces a photo in place, keeping the order", () => {
    const [a, b, c] = photos(3);
    let d = ops.addSetPhotos(defaultManifest, office(), [a, b, c]);
    const next = photo({ consent: false });
    d = ops.replaceSetPhoto(d, office(), b.id, next);
    expect(d.office.photos.map((p) => p.id)).toEqual([a.id, next.id, c.id]);
    expect(d.office.photos[1].consent).toBe(false);
  });

  it("reorders photos within a set", () => {
    const [a, b, c] = photos(3);
    const d = ops.moveSetPhoto(ops.addSetPhotos(defaultManifest, office(), [a, b, c]), office(), c.id, -1);
    expect(d.office.photos.map((p) => p.id)).toEqual([a.id, c.id, b.id]);
  });

  it("puts the placeholder back when the last photo is removed", () => {
    const [a, b] = photos(2);
    let d = ops.addSetPhotos(defaultManifest, office(), [a, b]);
    d = ops.removeSetPhoto(d, office(), a.id);
    expect(d.office.photos.map((p) => p.id)).toEqual([b.id]);
    d = ops.removeSetPhoto(d, office(), b.id);
    expect(d.office).toEqual(defaultManifest.office);
  });

  it("edits a set's caption and a photo's consent", () => {
    let d = ops.addSetPhotos(defaultManifest, office(), [plain({ consent: false })]);
    d = ops.updateSetCaption(d, office(), "Our Vijayapura office");
    d = ops.updatePhoto(d, d.office.photos[0].id, { consent: true });
    expect(d.office).toMatchObject({ caption: "Our Vijayapura office", photos: [{ consent: true }] });
  });

  it("shows set photos with alt text from the caption", () => {
    const set: PhotoSet = { id: "festival", caption: "Festival celebrations", photos: [plain(), plain()] };
    expect(setDisplayPhotos(set).map((p) => p.alt)).toEqual(["Festival celebrations, photo 1 of 2", "Festival celebrations, photo 2 of 2"]);
    expect(setDisplayPhotos({ ...set, photos: [plain()] })[0].alt).toBe("Festival celebrations");
  });

  it("keeps exactly one portrait", () => {
    const next = photo();
    const d = ops.replacePortrait(real(), "founder", next);
    expect(d.founder.id).toBe(next.id);
    expect(JSON.stringify(d)).not.toContain(defaultManifest.founder.src);
  });

  it("refuses the 10th photo for a CSR event", () => {
    const e = event({ photos: photos(9) });
    expect(() => ops.addCsrPhotos(real({ csrEvents: [e] }), e.id, photos(1))).toThrow(ops.LimitError);
  });
});

describe("migrating the old gallery format", () => {
  it("turns gallery photos into slots and spot photos into sets", () => {
    const gallery = photos(7).map((p, i) => ({ ...p, caption: `Old ${i + 1}` }));
    const officeSelected = photo({ caption: "Office front" });
    const officeExtras = photos(4).map((p) => ({ ...p, from: "office" as const }));
    const old = { ...defaultManifest, life: [...gallery, ...officeExtras], office: officeSelected, learners: defaultManifest.learners.photos[0] };
    const m = manifestSchema.parse(migrateManifest(old));
    expect(m.life.map((s) => s.caption)).toEqual(["Old 1", "Old 2", "Old 3", "Old 4", "Old 5", "Old 6"]);
    expect(m.life[0].photos[0]).toMatchObject({ id: gallery[0].id, caption: "", alt: "" });
    expect(m.office).toMatchObject({ caption: "Office front" });
    expect(m.office.photos.map((p) => p.id)).toEqual([officeSelected.id, ...officeExtras.slice(0, 3).map((p) => p.id)]);
    expect(m.learners).toEqual(defaultManifest.learners);
  });

  it("leaves a current manifest alone", () => {
    expect(migrateManifest(defaultManifest)).toBe(defaultManifest);
  });
});

describe("CSR listing", () => {
  it("shows the example events only until a real one is visible", () => {
    expect(hasRealCsrEvent(defaultManifest)).toBe(false);
    expect(listedCsrEvents(defaultManifest)).toHaveLength(2);
    const m = real({ csrEvents: [...defaultManifest.csrEvents, event({ date: "2026-01-10" }), event({ date: "2026-09-01" }), event({ hidden: true })] });
    expect(hasRealCsrEvent(m)).toBe(true);
    expect(listedCsrEvents(m).map((e) => e.date)).toEqual(["2026-09-01", "2026-01-10"]);
  });

  it("formats event dates", () => {
    expect(formatEventDate("2026-08-15")).toBe("15 August 2026");
    expect(formatEventDate("[Date]")).toBe("[Date]");
  });
});

describe("size warnings", () => {
  it("flags photos below the minimum in either orientation", () => {
    expect(isBelowMinimum({ width: 1000, height: 750 }, "life")).toBe(true);
    expect(isBelowMinimum({ width: 900, height: 1200 }, "life")).toBe(false);
    expect(isBelowMinimum({ width: 430, height: 537 }, "portrait")).toBe(true);
  });
});

describe("CSR photos", () => {
  it("need consent but no caption or alt text of their own", () => {
    const e = event({ photos: photos(3).map((p) => ({ ...p, caption: "", alt: "" })) });
    expect(manifestProblems(real({ csrEvents: [e] }))).toEqual([]);
    const noConsent = event({ photos: [...photos(2), photo({ caption: "", alt: "", consent: false })] });
    expect(manifestProblems(real({ csrEvents: [noConsent] }))).toEqual([expect.stringContaining("Consent")]);
  });

  it("get their screen-reader text from the event, and show no caption", () => {
    const e = event({ title: "Tree planting", date: "2026-08-15", photos: photos(4).map((p) => ({ ...p, caption: "", alt: "" })) });
    const shown = csrDisplayPhotos(e);
    expect(shown[1].alt).toBe("Tree planting, 15 August 2026, photo 2 of 4");
    expect(shown.every((p) => p.caption === "")).toBe(true);
  });
});
