import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, list, put } from "@vercel/blob";
import { revalidateTag, unstable_cache } from "next/cache";
import { defaultManifest } from "./defaults";
import { migrateManifest } from "./migrate";
import { allPhotos, manifestSchema, type PhotoManifest } from "./schema";

/**
 * Where the photo manifest and the uploaded photos live.
 * - "blob": Vercel Blob (BLOB_READ_WRITE_TOKEN is set). Used on Vercel.
 * - "local": files under PHOTOS_DATA_DIR (default .data/), for `npm run dev` and the e2e tests. Uploads are served by
 *   app/uploads/[name]/route.ts.
 * - "none": nothing configured. The site shows the defaults from ./defaults.ts and the admin page is read-only.
 */
export type StorageDriver = "blob" | "local" | "none";

export function storageDriver(): StorageDriver {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  if (process.env.PHOTOS_DATA_DIR || process.env.NODE_ENV === "development") return "local";
  return "none";
}

export const PHOTOS_TAG = "photos";
const MANIFEST_PREFIX = "content/photos-";
const PHOTO_PREFIX = "photos/";
/** Uploads that never got published (a discarded draft) are deleted after this long. */
const ORPHAN_GRACE_MS = 24 * 60 * 60 * 1000;

const dataDir = () => path.resolve(process.env.PHOTOS_DATA_DIR || ".data");
export const localUploadsDir = () => path.join(dataDir(), "uploads");
const localManifestFile = () => path.join(dataDir(), "photos.json");

export class PublishConflictError extends Error {
  constructor() {
    super("Someone else published photo changes after you opened the admin page.");
  }
}

/** The latest published manifest, read straight from storage (no cache). Used by the admin page and on publish. */
export async function readManifestFresh(): Promise<PhotoManifest> {
  const driver = storageDriver();
  let raw: unknown = null;
  if (driver === "blob") {
    const latest = await latestBlobManifest();
    if (latest) {
      const res = await fetch(latest.url, { cache: "no-store" });
      if (!res.ok) throw new Error(`Couldn't read the photo manifest (${res.status})`);
      raw = await res.json();
    }
  } else if (driver === "local") {
    raw = await readFile(localManifestFile(), "utf8").then(JSON.parse, (e: NodeJS.ErrnoException) => {
      if (e.code === "ENOENT") return null;
      throw e;
    });
  }
  if (raw === null) return defaultManifest;
  // A stored manifest that doesn't validate is a bug, not something to hide: fail loudly (a build fails; a page
  // being revalidated keeps its previous version).
  return manifestSchema.parse(migrateManifest(raw));
}

/**
 * The published manifest for the public pages. Cached and tagged, so pages stay static and are rebuilt within
 * seconds when the admin publishes (revalidateTag in publishPhotos).
 */
export const getPhotos = unstable_cache(readManifestFresh, ["photo-manifest"], { tags: [PHOTOS_TAG] });

async function latestBlobManifest() {
  const blobs = await listAllBlobs(MANIFEST_PREFIX);
  // Names carry the zero-padded version, so the highest name is the newest.
  return blobs.sort((a, b) => b.pathname.localeCompare(a.pathname))[0] ?? null;
}

/**
 * Publishes a draft: checks it is based on the latest version and within every limit, stores it, deletes the photo
 * files nothing refers to any more, and refreshes the public pages.
 */
export async function publishPhotos(draft: unknown, expectedVersion: number): Promise<PhotoManifest> {
  const driver = storageDriver();
  if (driver === "none") throw new Error("Photo storage isn't configured.");

  const current = await readManifestFresh();
  if (current.version !== expectedVersion) throw new PublishConflictError();
  const next = manifestSchema.parse({ ...(draft as object), version: current.version + 1, updatedAt: new Date().toISOString() });
  const body = JSON.stringify(next, null, 2);

  if (driver === "blob") {
    try {
      // Never overwritten: if two people publish the same version, the second write fails.
      await put(`${MANIFEST_PREFIX}${String(next.version).padStart(8, "0")}.json`, body, {
        access: "public", contentType: "application/json", addRandomSuffix: false, allowOverwrite: false, cacheControlMaxAge: 60,
      });
    } catch (e) {
      if (e instanceof Error && /already exists/i.test(e.message)) throw new PublishConflictError();
      throw e;
    }
  } else {
    await mkdir(dataDir(), { recursive: true });
    const tmp = `${localManifestFile()}.${randomUUID()}.tmp`;
    await writeFile(tmp, body, "utf8");
    await rename(tmp, localManifestFile());
  }

  revalidateTag(PHOTOS_TAG);
  // Clean-up never blocks a publish: anything left over is retried on the next one.
  await deleteUnusedFiles(next, current).catch((e) => console.error("[photos] clean-up failed:", e));
  return next;
}

async function listAllBlobs(prefix: string) {
  const blobs = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return blobs;
}

/**
 * Deletes photos and manifests nothing has shown for 24 hours, and uploads that were never published.
 * On Blob, a removed photo is not deleted at once: a cached page (revalidateTag only marks pages stale) or the image
 * optimizer may still point at it. So a manifest is kept while it was live within the last 24 hours, and so is every
 * photo it uses.
 */
async function deleteUnusedFiles(next: PhotoManifest, previous: PhotoManifest) {
  const used = new Set(allPhotos(next).map((p) => p.src));
  const cutoff = Date.now() - ORPHAN_GRACE_MS;

  if (storageDriver() === "blob") {
    const nextName = `${MANIFEST_PREFIX}${String(next.version).padStart(8, "0")}.json`;
    // Oldest first. The listing may not show the manifest just written yet, so leave it out and treat it as last.
    const older = (await listAllBlobs(MANIFEST_PREFIX)).filter((b) => b.pathname !== nextName).sort((a, b) => a.pathname.localeCompare(b.pathname));
    // A manifest was live until the next one was written: keep it if that happened within the grace period.
    const replacedAt = (i: number) => (i === older.length - 1 ? Date.now() : older[i + 1].uploadedAt.getTime());
    const stale: string[] = [];
    for (const [i, m] of older.entries()) {
      if (replacedAt(i) < cutoff) { stale.push(m.url); continue; }
      const res = await fetch(m.url, { cache: "no-store" });
      // Without the full list of photos in use, deleting anything would be unsafe: give up until the next publish.
      if (!res.ok) throw new Error(`Couldn't read ${m.pathname} (${res.status})`);
      for (const p of allPhotos(manifestSchema.parse(migrateManifest(await res.json())))) used.add(p.src);
    }
    for (const b of await listAllBlobs(PHOTO_PREFIX)) if (!used.has(b.url) && b.uploadedAt.getTime() < cutoff) stale.push(b.url);
    if (stale.length) await del([...new Set(stale)]);
    return;
  }

  // Local (npm run dev, e2e): no CDN cache in front, so removed photos go at once.
  const removed = allPhotos(previous).map((p) => p.src).filter((src) => !used.has(src));
  const dir = localUploadsDir();
  const names = await readdir(dir).catch(() => [] as string[]);
  for (const name of names) {
    const src = `/uploads/${name}`;
    if (used.has(src)) continue;
    const isRemoved = removed.includes(src);
    const old = (await stat(path.join(dir, name))).mtimeMs < cutoff;
    if (isRemoved || old) await unlink(path.join(dir, name));
  }
}

/** Saves an upload for the local driver and returns its public path. */
export async function saveLocalUpload(section: string, data: ArrayBuffer, extension: "webp" | "jpg") {
  await mkdir(localUploadsDir(), { recursive: true });
  const name = `${section}-${randomUUID()}.${extension}`;
  await writeFile(path.join(localUploadsDir(), name), Buffer.from(data));
  return `/uploads/${name}`;
}
