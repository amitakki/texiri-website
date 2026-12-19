import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/**
 * Settings are stored encrypted (AES-256-GCM), so the stored file is unreadable even if its address leaks. The key is
 * derived from the Blob store token: whoever holds that token can replace every photo and setting anyway. If the token
 * is ever rotated, the saved settings can't be read any more and fall back to the Vercel variables until re-entered.
 */
function key(secret: string) {
  return createHash("sha256").update(`texiri-settings-v1:${secret}`).digest();
}

export function settingsSecret() {
  return process.env.BLOB_READ_WRITE_TOKEN || process.env.ADMIN_SESSION_SECRET || "local-development-only";
}

export function encryptJson(value: unknown, secret = settingsSecret()): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(secret), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return JSON.stringify({ v: 1, iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: data.toString("base64") });
}

/** Returns null when the file was encrypted with another key or has been tampered with. */
export function decryptJson<T>(text: string, secret = settingsSecret()): T | null {
  try {
    const { v, iv, tag, data } = JSON.parse(text) as { v: number; iv: string; tag: string; data: string };
    if (v !== 1) return null;
    const decipher = createDecipheriv("aes-256-gcm", key(secret), Buffer.from(iv, "base64"));
    decipher.setAuthTag(Buffer.from(tag, "base64"));
    const plain = Buffer.concat([decipher.update(Buffer.from(data, "base64")), decipher.final()]);
    return JSON.parse(plain.toString("utf8")) as T;
  } catch {
    return null;
  }
}
