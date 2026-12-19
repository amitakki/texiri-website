import { describe, expect, it } from "vitest";
import { createLoginLimiter } from "@/lib/admin/login-limit";

describe("admin login limiter", () => {
  it("blocks an IP after 5 failures until the window passes", () => {
    const limit = createLoginLimiter();
    const t = 1_000_000;
    for (let i = 0; i < 5; i++) {
      expect(limit.isBlocked("1.1.1.1", t)).toBe(false);
      limit.recordFailure("1.1.1.1", t);
    }
    expect(limit.isBlocked("1.1.1.1", t)).toBe(true);
    expect(limit.isBlocked("2.2.2.2", t)).toBe(false);
    expect(limit.isBlocked("1.1.1.1", t + 10 * 60 * 1000)).toBe(false);
  });

  it("blocks everyone after 30 failures in all, from rotating IPs", () => {
    const limit = createLoginLimiter();
    for (let i = 0; i < 30; i++) limit.recordFailure(`10.0.0.${i}`, 0);
    expect(limit.isBlocked("9.9.9.9", 1)).toBe(true);
  });

  it("clears an IP's failures on a successful sign-in", () => {
    const limit = createLoginLimiter();
    for (let i = 0; i < 5; i++) limit.recordFailure("1.1.1.1", 0);
    limit.recordSuccess("1.1.1.1");
    expect(limit.isBlocked("1.1.1.1", 1)).toBe(false);
  });
});
