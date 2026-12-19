import { placeholderFor } from "./defaults";
import { LIMITS } from "./limits";
import { realCount, type CsrEvent, type Photo, type PhotoManifest, type PhotoSet, type PortraitKey } from "./schema";

/**
 * Edits the admin page makes to a draft manifest. Each returns a new draft and never mutates its input, or throws
 * a LimitError with a message for the admin when a limit would be broken.
 */
export type Draft = PhotoManifest;

export class LimitError extends Error {}

const move = <T>(list: T[], from: number, to: number): T[] => {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

// --- Photo sets (Life at Texiri slots, office building, Shambhavi 108) -----------------------------------------

/** Applies `fn` to the set with this id, wherever it sits. */
function mapSet(d: Draft, setId: string, fn: (s: PhotoSet) => PhotoSet): Draft {
  const fix = (s: PhotoSet) => (s.id === setId ? fn(s) : s);
  return { ...d, life: d.life.map(fix), office: fix(d.office), learners: fix(d.learners) };
}

/** A photo in a set has no caption or alt text of its own: the set's caption describes it. */
const plain = (p: Photo): Photo => ({ ...p, caption: "", alt: "" });

/** How many more photos a set can take. A placeholder doesn't count: the first upload replaces it. */
export function setRoom(s: PhotoSet) {
  return LIMITS.setMax - realCount(s);
}

/** Adds uploads to the end of a set's carousel; the placeholder, if any, goes. */
export function addSetPhotos(d: Draft, setId: string, photos: Photo[]): Draft {
  return mapSet(d, setId, (s) => {
    if (photos.length > setRoom(s)) {
      throw new LimitError(`"${s.caption}" can have at most ${LIMITS.setMax} photos. There is room for ${Math.max(0, setRoom(s))} more.`);
    }
    return { ...s, photos: [...s.photos.filter((p) => !p.placeholder), ...photos.map(plain)] };
  });
}

/** "Replace photo": the new photo takes the old one's place in the carousel (consent comes from the new photo). */
export function replaceSetPhoto(d: Draft, setId: string, photoId: string, photo: Photo): Draft {
  return mapSet(d, setId, (s) => ({ ...s, photos: s.photos.map((p) => (p.id === photoId ? plain(photo) : p)) }));
}

/** Moves a photo one place earlier (-1) or later (+1) in its carousel. The first is shown first. */
export function moveSetPhoto(d: Draft, setId: string, photoId: string, by: -1 | 1): Draft {
  return mapSet(d, setId, (s) => {
    const i = s.photos.findIndex((p) => p.id === photoId);
    return i < 0 ? s : { ...s, photos: move(s.photos, i, i + by) };
  });
}

/** Removes a photo; removing the last one puts the placeholder illustration back, so a slot is never empty. */
export function removeSetPhoto(d: Draft, setId: string, photoId: string): Draft {
  return mapSet(d, setId, (s) => {
    const photos = s.photos.filter((p) => p.id !== photoId);
    const fallback = placeholderFor(s.id);
    return { ...s, photos: photos.length === 0 && fallback ? [fallback] : photos };
  });
}

export function updateSetCaption(d: Draft, setId: string, caption: string): Draft {
  return mapSet(d, setId, (s) => ({ ...s, caption }));
}

// --- Portraits -------------------------------------------------------------------------------------------------

/** Exactly one portrait per leader: a new upload replaces the old one (its file is deleted a day after publishing, see deleteUnusedFiles). */
export function replacePortrait(d: Draft, key: PortraitKey, photo: Photo): Draft {
  return { ...d, [key]: photo };
}

// --- Any photo -------------------------------------------------------------------------------------------------

type PhotoPatch = Partial<Pick<Photo, "alt" | "caption" | "consent">>;

/** Edits a photo's caption, alt text or consent wherever it sits. */
export function updatePhoto(d: Draft, id: string, patch: PhotoPatch): Draft {
  const fix = (p: Photo) => (p.id === id ? { ...p, ...patch } : p);
  return {
    ...d,
    ...mapPhotosInSets(d, fix),
    founder: fix(d.founder),
    santosh: fix(d.santosh),
    csrEvents: d.csrEvents.map((e) => ({ ...e, photos: e.photos.map(fix) })),
  };
}

function mapPhotosInSets(d: Draft, fix: (p: Photo) => Photo) {
  const inSet = (s: PhotoSet) => ({ ...s, photos: s.photos.map(fix) });
  return { life: d.life.map(inSet), office: inSet(d.office), learners: inSet(d.learners) };
}

// --- CSR events ------------------------------------------------------------------------------------------------

export function addCsrEvent(d: Draft, id: string): Draft {
  const event: CsrEvent = { id, title: "", date: "", place: "Vijayapura", summary: "", hidden: true, photos: [] };
  return { ...d, csrEvents: [event, ...d.csrEvents] };
}

type EventPatch = Partial<Pick<CsrEvent, "title" | "date" | "place" | "summary" | "hidden">>;

export function updateCsrEvent(d: Draft, id: string, patch: EventPatch): Draft {
  return { ...d, csrEvents: d.csrEvents.map((e) => (e.id === id && !e.placeholder ? { ...e, ...patch } : e)) };
}

/** Deletes an event; its photo files are deleted a day after publishing. */
export function removeCsrEvent(d: Draft, id: string): Draft {
  return { ...d, csrEvents: d.csrEvents.filter((e) => e.id !== id) };
}

export function csrRoom(e: CsrEvent) {
  return LIMITS.csrMax - e.photos.length;
}

export function addCsrPhotos(d: Draft, eventId: string, photos: Photo[]): Draft {
  const e = d.csrEvents.find((x) => x.id === eventId);
  if (!e || e.placeholder) return d;
  if (photos.length > csrRoom(e)) throw new LimitError(`An event can have at most ${LIMITS.csrMax} photos. There is room for ${csrRoom(e)} more.`);
  return mapEvent(d, eventId, (x) => ({ ...x, photos: [...x.photos, ...photos.map(plain)] }));
}

export function moveCsrPhoto(d: Draft, eventId: string, photoId: string, by: -1 | 1): Draft {
  return mapEvent(d, eventId, (e) => {
    const i = e.photos.findIndex((p) => p.id === photoId);
    return i < 0 ? e : { ...e, photos: move(e.photos, i, i + by) };
  });
}

/** "Make cover": the first photo is the event's cover. */
export function makeCsrCover(d: Draft, eventId: string, photoId: string): Draft {
  return mapEvent(d, eventId, (e) => {
    const i = e.photos.findIndex((p) => p.id === photoId);
    return i < 0 ? e : { ...e, photos: move(e.photos, i, 0) };
  });
}

export function removeCsrPhoto(d: Draft, eventId: string, photoId: string): Draft {
  return mapEvent(d, eventId, (e) => ({ ...e, photos: e.photos.filter((p) => p.id !== photoId) }));
}

function mapEvent(d: Draft, id: string, fn: (e: CsrEvent) => CsrEvent): Draft {
  return { ...d, csrEvents: d.csrEvents.map((e) => (e.id === id && !e.placeholder ? fn(e) : e)) };
}
