/**
 * Always-on brake on /admin/ password guessing, so the sign-in is never unlimited when Upstash and Turnstile aren't
 * configured. Counts failed attempts in this server instance's memory: 5 per IP and 30 in all per 10 minutes. It is
 * per instance (Vercel may run several, and a cold start forgets), so it slows guessing rather than stopping it;
 * the Upstash limit in lib/rate-limit.ts, when configured, applies across instances on top of this.
 */
export const LOGIN_WINDOW_MS = 10 * 60 * 1000;
export const LOGIN_MAX_PER_IP = 5;
export const LOGIN_MAX_TOTAL = 30;

const ALL = "*";

export function createLoginLimiter({ windowMs = LOGIN_WINDOW_MS, perIp = LOGIN_MAX_PER_IP, total = LOGIN_MAX_TOTAL } = {}) {
  const failures = new Map<string, number[]>();

  const recent = (key: string, now: number) => {
    const list = (failures.get(key) ?? []).filter((t) => now - t < windowMs);
    if (list.length) failures.set(key, list);
    else failures.delete(key);
    return list;
  };

  return {
    /** True while this IP, or the sign-in as a whole, has used up its failed attempts. */
    isBlocked(ip: string | null, now = Date.now()) {
      return recent(ip ?? "unknown", now).length >= perIp || recent(ALL, now).length >= total;
    },
    recordFailure(ip: string | null, now = Date.now()) {
      for (const key of [ip ?? "unknown", ALL]) failures.set(key, [...recent(key, now), now]);
    },
    /** A successful sign-in clears that IP's failures (not the overall count). */
    recordSuccess(ip: string | null) {
      failures.delete(ip ?? "unknown");
    },
  };
}

export const loginLimiter = createLoginLimiter();
