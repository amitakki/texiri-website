import type { CsrEvent, Photo, PhotoManifest, PhotoSet } from "./schema";

/**
 * The photos shipped in the code: stand-in illustrations (with a "PLACEHOLDER IMAGE" badge), the two leadership
 * portraits and two example CSR events. Used when no photo storage is configured (local development, CI) and as
 * the starting point of the first publish from /admin/. After that, the stored manifest replaces this file.
 */
const ph = (name: string) => `/images/placeholders/${name}.svg`;
// The placeholder illustrations are 1600×1200 (4:3); the portraits are their original sizes.
const slot = (id: string, src: string, caption: string, alt: string): Photo => ({ id, src, width: 1600, height: 1200, alt, caption, consent: false, placeholder: true });

const set = (id: string, caption: string, placeholder: Photo): PhotoSet => ({ id, caption, photos: [placeholder] });

const csrSlot = (id: string, caption: string, alt: string, drawing = "csr-event") => slot(id, ph(drawing), caption, alt);

const exampleEvents: CsrEvent[] = [
  {
    id: "example-event-1", title: "[Event title]", date: "[Date]", place: "Vijayapura", hidden: false, placeholder: true,
    summary: "What we did, who we did it with and why it matters, in two or three sentences. For example: the cause, the partner organisation, how many colleagues volunteered and what was achieved.",
    photos: [
      csrSlot("example-1-a", "Volunteers on the day", "Texiri volunteers at a CSR event"),
      csrSlot("example-1-b", "With the partner organisation", "Texiri volunteers with the partner organisation"),
      csrSlot("example-1-c", "The result", "The result of the CSR activity"),
    ],
  },
  {
    id: "example-event-2", title: "[Event title]", date: "[Date]", place: "Vijayapura", hidden: false, placeholder: true,
    summary: "A second event, in the same format. For example: a school visit where volunteers handed out school kits and ran a computer class. Add as many events as you like; the newest goes at the top.",
    photos: [
      csrSlot("example-2-a", "Handing out school kits", "Texiri volunteers handing school bags to pupils in a classroom", "csr-school-kits"),
      csrSlot("example-2-b", "A computer class", "A Texiri volunteer helping pupils at their laptops", "csr-computer-class"),
      csrSlot("example-2-c", "With the pupils", "Texiri volunteers and pupils outside the school", "csr-group-photo"),
    ],
  },
];

export const defaultManifest: PhotoManifest = {
  version: 0,
  updatedAt: "2026-12-19T00:00:00.000Z",
  life: [
    set("team", "The team at the Vijayapura office", slot("default-team", ph("team-photo"), "The team at the Vijayapura office", "The Texiri team at the Vijayapura office")),
    set("festival", "Festival celebrations", slot("default-festival", ph("life-at-texiri"), "Festival celebrations", "Texiri colleagues celebrating a festival at the office")),
    set("birthdays", "Birthdays and work anniversaries", slot("default-birthdays", ph("life-at-texiri"), "Birthdays and work anniversaries", "Colleagues cutting a cake for a work anniversary")),
    set("outings", "Team outings", slot("default-outings", ph("life-at-texiri"), "Team outings", "The Texiri team on a team outing")),
    set("learning", "Learning sessions", slot("default-learning", ph("life-at-texiri"), "Learning sessions", "Consultants at an internal SAP knowledge-sharing session")),
    set("navi-mumbai", "Navi Mumbai office", slot("default-navi-mumbai", ph("life-at-texiri"), "Navi Mumbai office", "The Texiri team at the Navi Mumbai office")),
  ],
  office: set("office", "The Vijayapura office", slot("default-office", ph("office"), "The Vijayapura office", "The Texiri Solutions office building in Vijayapura")),
  learners: set("learners", "Shambhavi 108 learners", slot("default-learners", ph("learners"), "Shambhavi 108 learners", "Shambhavi 108 learners restarting their careers, coding on laptops")),
  // From the old site's Team page (343×444), and the supplied photo cropped to 4:5 (430×537). Already approved.
  founder: { id: "default-founder", src: "/images/team/muttu-sarashetti.jpg", width: 343, height: 444, consent: true, caption: "Muttu Sarashetti", alt: "Muttu Sarashetti, Founder and CEO of Texiri Solutions" },
  santosh: { id: "default-santosh", src: "/images/team/santosh-angadi.jpg", width: 430, height: 537, consent: true, caption: "Santosh S Angadi", alt: "Santosh S Angadi, Chief Revenue Officer of Texiri Solutions" },
  csrEvents: exampleEvents,
};

/** The placeholder illustration a photo set falls back to when its last real photo is removed. */
export function placeholderFor(setId: string): Photo | undefined {
  const sets = [...defaultManifest.life, defaultManifest.office, defaultManifest.learners];
  return sets.find((s) => s.id === setId)?.photos[0];
}
