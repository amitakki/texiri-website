import { getSetting } from "./settings/store";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Server-side Turnstile check. Skipped when no secret key is set (admin settings or Vercel variable). The admin
 * settings page warns when only one of the two keys is set;
 * otherwise fails closed on a missing token, a network error or a bad response.
 * `envOnly` ignores the admin settings and uses only the Vercel variable: the /admin/ sign-in uses it, so a wrong key
 * saved on the admin page can't lock everyone out of the page where it would be corrected.
 */
export async function verifyTurnstile(token: string, ip: string | null, { envOnly = false } = {}): Promise<boolean> {
  const secret = envOnly ? process.env.TURNSTILE_SECRET_KEY?.trim() : await getSetting("TURNSTILE_SECRET_KEY");
  if (!secret) return true;
  if (!token) return false;
  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, ...(ip ? { remoteip: ip } : {}) }),
      cache: "no-store",
    });
    if (!res.ok) return false;
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch {
    return false;
  }
}
