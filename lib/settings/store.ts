import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { del, list, put } from "@vercel/blob";
import { revalidateTag, unstable_cache } from "next/cache";
import { isProd } from "@/lib/env";
import { storageDriver } from "@/lib/photos/store";
import { decryptJson, encryptJson } from "./crypto";
import { resolveSettings, SETTING_KEYS, type ResolvedSettings, type SavedSettings, type SettingKey } from "./definitions";

/**
 * Admin settings (/admin/?tab=settings), stored encrypted next to the photos: Vercel Blob, or .data/ locally.
 * Each environment (production, preview, local) keeps its own file, so a preview can never change the live site.
 * Read at runtime and cached; saving refreshes the cache at once, so no deployment is needed.
 */
export const SETTINGS_TAG = "settings";

/** production, preview or development on Vercel; "local" elsewhere. */
export const settingsEnvironment = () => process.env.VERCEL_ENV || "local";
const prefix = () => `content/settings-${settingsEnvironment()}-`;
const localFile = () => path.join(path.resolve(process.env.PHOTOS_DATA_DIR || ".data"), `settings-${settingsEnvironment()}.json`);

export type StoredSettings = { values: SavedSettings; updatedAt: string | null };

/** The saved values, straight from storage. Unknown keys are dropped. */
export async function readSavedSettingsFresh(): Promise<StoredSettings> {
  const driver = storageDriver();
  let text: string | null = null;
  if (driver === "blob") {
    const { blobs } = await list({ prefix: prefix(), limit: 1000 });
    const latest = blobs.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())[0];
    if (latest) {
      const res = await fetch(latest.url, { cache: "no-store" });
      if (!res.ok) throw new Error(`Couldn't read the settings (${res.status})`);
      text = await res.text();
    }
  } else if (driver === "local") {
    text = await readFile(localFile(), "utf8").catch((e: NodeJS.ErrnoException) => {
      if (e.code === "ENOENT") return null;
      throw e;
    });
  }
  if (!text) return { values: {}, updatedAt: null };
  const stored = decryptJson<StoredSettings>(text);
  if (!stored) {
    console.error("[settings] the saved settings can't be decrypted (was the Blob token rotated?); using the Vercel variables");
    return { values: {}, updatedAt: null };
  }
  const values: SavedSettings = {};
  for (const key of SETTING_KEYS) if (typeof stored.values?.[key] === "string") values[key] = stored.values[key];
  return { values, updatedAt: stored.updatedAt };
}

const cachedSaved = unstable_cache(readSavedSettingsFresh, ["site-settings"], { tags: [SETTINGS_TAG] });

/** The settings in force: saved value → Vercel variable → default. Cheap to call: cached until the next save. */
export async function getSettings(): Promise<ResolvedSettings> {
  // Without storage (unit tests, a deployment with no Blob store) there is nothing saved: skip the cache.
  const saved = storageDriver() === "none" ? { values: {} } : await cachedSaved().catch((e) => {
    console.error("[settings] read failed; using the Vercel variables:", e);
    return { values: {} };
  });
  return resolveSettings(saved.values, process.env);
}

export async function getSetting(key: SettingKey): Promise<string | undefined> {
  return (await getSettings())[key];
}

/** The Google Analytics measurement ID, on the production site only: previews and local builds are never measured. */
export const getAnalyticsId = async () => (isProd ? getSetting("NEXT_PUBLIC_GA_ID") : undefined);

/** Stores the saved values (encrypted) and refreshes every page and action that reads settings. */
export async function writeSavedSettings(values: SavedSettings): Promise<StoredSettings> {
  const driver = storageDriver();
  if (driver === "none") throw new Error("Storage isn't configured.");
  const stored: StoredSettings = { values, updatedAt: new Date().toISOString() };
  const body = encryptJson(stored);
  if (driver === "blob") {
    const old = (await list({ prefix: prefix(), limit: 1000 })).blobs.map((b) => b.url);
    // A random name each time: never served stale from the CDN, and not guessable.
    await put(`${prefix()}${randomUUID()}.json`, body, { access: "public", contentType: "application/json", addRandomSuffix: true, cacheControlMaxAge: 60 });
    if (old.length) await del(old).catch((e) => console.error("[settings] clean-up failed:", e));
  } else {
    await mkdir(path.dirname(localFile()), { recursive: true });
    const tmp = `${localFile()}.${randomUUID()}.tmp`;
    await writeFile(tmp, body, "utf8");
    await rename(tmp, localFile());
  }
  revalidateTag(SETTINGS_TAG);
  return stored;
}
