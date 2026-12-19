import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, list, put } from "@vercel/blob";
import { revalidateTag, unstable_cache } from "next/cache";
import { storageDriver } from "@/lib/photos/store";
import { defaultRolesDoc } from "./defaults";
import { rolesDocSchema, type RolesDoc } from "./schema";

/**
 * Where the open roles live: next to the photos (Vercel Blob, or .data/ locally), as one versioned JSON document shared
 * by every environment, like the photo manifest. Public data, so not encrypted. Until the first save, the six
 * built-in roles in ./defaults.ts are used.
 */
export const ROLES_TAG = "roles";
const PREFIX = "content/roles-";
const localFile = () => path.join(path.resolve(process.env.PHOTOS_DATA_DIR || ".data"), "roles.json");
const blobName = (version: number) => `${PREFIX}${String(version).padStart(8, "0")}.json`;

export class RolesConflictError extends Error {
  constructor() {
    super("Someone else changed the roles after you opened the admin page.");
  }
}

async function roleBlobs() {
  const blobs = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  // Names carry the zero-padded version, so the highest name is the newest.
  return blobs.sort((a, b) => b.pathname.localeCompare(a.pathname));
}

/** The latest saved roles, straight from storage (no cache). Used by the admin page and before every save. */
export async function readRolesFresh(): Promise<RolesDoc> {
  const driver = storageDriver();
  let raw: unknown = null;
  if (driver === "blob") {
    const latest = (await roleBlobs())[0];
    if (latest) {
      const res = await fetch(latest.url, { cache: "no-store" });
      if (!res.ok) throw new Error(`Couldn't read the roles (${res.status})`);
      raw = await res.json();
    }
  } else if (driver === "local") {
    raw = await readFile(localFile(), "utf8").then(JSON.parse, (e: NodeJS.ErrnoException) => {
      if (e.code === "ENOENT") return null;
      throw e;
    });
  }
  if (raw === null) return defaultRolesDoc;
  // A stored document that doesn't validate is a bug: fail loudly rather than show a wrong list.
  return rolesDocSchema.parse(raw);
}

/** The roles for the public pages. Cached and tagged: pages update within seconds of a save (revalidateTag below). */
export const getRoles = unstable_cache(readRolesFresh, ["open-roles"], { tags: [ROLES_TAG] });

/** Saves the next version, if nobody else saved since `expectedVersion`, and refreshes the public pages. */
export async function writeRoles(doc: RolesDoc, expectedVersion: number): Promise<RolesDoc> {
  const driver = storageDriver();
  if (driver === "none") throw new Error("Storage isn't configured.");
  const current = await readRolesFresh();
  if (current.version !== expectedVersion) throw new RolesConflictError();
  const next = rolesDocSchema.parse({ ...doc, version: current.version + 1, updatedAt: new Date().toISOString() });
  const body = JSON.stringify(next, null, 2);

  if (driver === "blob") {
    try {
      // Never overwritten: if two people save the same version, the second write fails.
      await put(blobName(next.version), body, { access: "public", contentType: "application/json", addRandomSuffix: false, allowOverwrite: false, cacheControlMaxAge: 60 });
    } catch (e) {
      if (e instanceof Error && /already exists/i.test(e.message)) throw new RolesConflictError();
      throw e;
    }
    // Clean-up never blocks a save: anything left over is removed on the next one.
    await roleBlobs()
      .then((blobs) => blobs.filter((b) => b.pathname !== blobName(next.version)).map((b) => b.url))
      .then((stale) => (stale.length ? del(stale) : undefined))
      .catch((e) => console.error("[roles] clean-up failed:", e));
  } else {
    await mkdir(path.dirname(localFile()), { recursive: true });
    const tmp = `${localFile()}.${randomUUID()}.tmp`;
    await writeFile(tmp, body, "utf8");
    await rename(tmp, localFile());
  }

  revalidateTag(ROLES_TAG);
  return next;
}
