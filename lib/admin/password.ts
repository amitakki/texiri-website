import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

/**
 * Checks the admin password against ADMIN_PASSWORD_HASH, which has the form "scrypt:<salt base64>:<hash base64>".
 * Generate it with `node scripts/hash-admin-password.mjs`. The comparison is constant-time.
 */
export async function checkAdminPassword(password: string, stored = process.env.ADMIN_PASSWORD_HASH): Promise<boolean> {
  if (!stored || !password) return false;
  const [scheme, saltB64, hashB64] = stored.split(":");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  if (expected.length < 32) return false;
  const actual = await scryptAsync(password, Buffer.from(saltB64, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}
