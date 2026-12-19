/**
 * The admin session: an HMAC-signed cookie that expires after 8 hours. Uses Web Crypto only, so the same code runs
 * in middleware.ts and in server actions. The password check itself is in ./password.ts (Node only).
 */
export const SESSION_COOKIE = "texiri_admin";
export const SESSION_SECONDS = 8 * 60 * 60;

const encoder = new TextEncoder();

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET ?? "";
  return s.length >= 32 ? s : null;
}

/** The admin page works only once both ADMIN_PASSWORD_HASH and a 32+ character ADMIN_SESSION_SECRET are set. */
export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD_HASH && secret());
}

/**
 * The signing key also covers ADMIN_PASSWORD_HASH, so changing the password (or the secret) ends every session.
 * Signing out deletes the cookie only; a copied cookie stays valid until it expires or the password changes.
 */
async function hmacKey(s: string) {
  const key = `${s}\n${process.env.ADMIN_PASSWORD_HASH ?? ""}`;
  return crypto.subtle.importKey("raw", encoder.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

const toB64url = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

function fromB64url(s: string): Uint8Array<ArrayBuffer> | null {
  try {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
    const out = new Uint8Array(new ArrayBuffer(bin.length));
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

/** "v1.<expiry ms>.<signature>" */
export async function createSessionToken(now = Date.now()): Promise<string> {
  const s = secret();
  if (!s) throw new Error("ADMIN_SESSION_SECRET is missing or shorter than 32 characters.");
  const payload = `v1.${now + SESSION_SECONDS * 1000}`;
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(s), encoder.encode(payload));
  return `${payload}.${toB64url(sig)}`;
}

/** True for an unexpired token signed with the current secret. crypto.subtle.verify compares in constant time. */
export async function verifySessionToken(token: string | undefined, now = Date.now()): Promise<boolean> {
  const s = secret();
  if (!s || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const expiry = Number(parts[1]);
  if (!Number.isFinite(expiry) || expiry <= now) return false;
  const sig = fromB64url(parts[2]);
  if (!sig) return false;
  return crypto.subtle.verify("HMAC", await hmacKey(s), sig, encoder.encode(`${parts[0]}.${parts[1]}`));
}
