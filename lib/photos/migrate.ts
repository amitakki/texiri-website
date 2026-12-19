import { defaultManifest } from "./defaults";
import { LIMITS } from "./limits";
import type { Photo, PhotoSet } from "./schema";

/**
 * Brings a manifest stored in an older format up to date before it is validated.
 *
 * Before December 2026 Life at Texiri was a free gallery (`life: Photo[]`) and the office building and Shambhavi 108
 * held one selected photo each, with their other photos in the gallery (`from`). Now each is a photo set. The first
 * six gallery photos (not from a spot) fill the six slots in order; each spot keeps its selected photo first, then
 * up to three of its extras. Anything else is dropped (its file is deleted on the next publish).
 */
export function migrateManifest(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const m = raw as Record<string, unknown>;
  const life = m.life;
  if (!Array.isArray(life) || life.length === 0 || !("src" in (life[0] as object))) return raw;

  type OldPhoto = Photo & { from?: "office" | "learners" };
  const old = life as OldPhoto[];
  const strip = (p: OldPhoto): Photo => {
    const copy: OldPhoto = { ...p };
    delete copy.from;
    return copy.placeholder ? copy : { ...copy, caption: "", alt: "" };
  };

  const gallery = old.filter((p) => !p.from);
  const slots: PhotoSet[] = defaultManifest.life.map((slot, i) => {
    const photo = gallery[i];
    if (!photo) return slot;
    return { id: slot.id, caption: photo.placeholder ? slot.caption : photo.caption || slot.caption, photos: [strip(photo)] };
  });
  const spot = (key: "office" | "learners"): PhotoSet => {
    const selected = m[key] as OldPhoto;
    const fallback = defaultManifest[key];
    if (!selected?.src) return fallback;
    const extras = old.filter((p) => p.from === key);
    const photos = [selected, ...extras].filter((p) => !p.placeholder).slice(0, LIMITS.setMax).map(strip);
    return photos.length ? { id: fallback.id, caption: selected.placeholder ? fallback.caption : selected.caption || fallback.caption, photos } : fallback;
  };
  return { ...m, life: slots, office: spot("office"), learners: spot("learners") };
}
