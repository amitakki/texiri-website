/**
 * Every photo limit on the site, in one place. The manifest schema (./schema.ts), the admin page and the public
 * renderers all read from here. Agreed with the client in December 2026; see docs/photo-requests.md.
 */
export const LIMITS = {
  /** Life at Texiri: six fixed slots, each with its own caption (Careers). */
  lifeSlots: 6,
  /** Photos per carousel: each Life at Texiri slot, the office building and Shambhavi 108. */
  setMax: 4,
  /** Photos per CSR event (the first is the cover). Applies to visible events; hidden ones may be incomplete. */
  csrMin: 3,
  csrMax: 9,
  /** Largest file the admin may pick, before it is resized in the browser. */
  fileMaxBytes: 25 * 1024 * 1024,
  /** Long edge after resizing in the browser. */
  maxEdge: 3000,
} as const;

/** File types the admin accepts. HEIC is converted in the browser; everything is stored as WebP. */
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"] as const;

export type PhotoSection = "life" | "office" | "learners" | "portrait" | "csr";

/**
 * Smallest size that still looks sharp (docs/photo-requests.md §2). Smaller photos are allowed with a warning.
 * `featured` is the first, large Life at Texiri slot and the cover of a CSR event.
 */
export const MIN_SIZE: Record<PhotoSection | "featured", { width: number; height: number }> = {
  life: { width: 1200, height: 900 },
  featured: { width: 2000, height: 1500 },
  office: { width: 1600, height: 1200 },
  learners: { width: 1600, height: 1000 },
  portrait: { width: 720, height: 900 },
  csr: { width: 1200, height: 900 },
};

/** True when a photo is smaller than the minimum in either direction. */
export function isBelowMinimum(size: { width: number; height: number }, section: PhotoSection | "featured") {
  const min = MIN_SIZE[section];
  // Compare the long and short edges, so a portrait-format phone photo isn't judged against landscape numbers twice.
  const [long, short] = size.width >= size.height ? [size.width, size.height] : [size.height, size.width];
  const [minLong, minShort] = min.width >= min.height ? [min.width, min.height] : [min.height, min.width];
  return long < minLong || short < minShort;
}
