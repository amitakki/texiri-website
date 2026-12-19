import { randomBytes, scryptSync } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkAdminPassword } from "@/lib/admin/password";
import { createSessionToken, SESSION_SECONDS, verifySessionToken } from "@/lib/admin/session";

describe("admin session cookie", () => {
  beforeEach(() => { process.env.ADMIN_SESSION_SECRET = "a".repeat(40); });
  afterEach(() => { delete process.env.ADMIN_SESSION_SECRET; });

  it("accepts its own token until it expires after 8 hours", async () => {
    const now = Date.now();
    const token = await createSessionToken(now);
    expect(await verifySessionToken(token, now + 1000)).toBe(true);
    expect(await verifySessionToken(token, now + SESSION_SECONDS * 1000 + 1)).toBe(false);
  });

  it("rejects forged and tampered tokens", async () => {
    const token = await createSessionToken();
    const [v, exp, sig] = token.split(".");
    expect(await verifySessionToken(`${v}.${Number(exp) + 3_600_000}.${sig}`)).toBe(false);
    expect(await verifySessionToken(`${v}.${exp}.${sig.slice(0, -2)}AA`)).toBe(false);
    expect(await verifySessionToken("v1.9999999999999.abc")).toBe(false);
    expect(await verifySessionToken(undefined)).toBe(false);
  });

  it("rejects a token signed with another secret", async () => {
    const token = await createSessionToken();
    process.env.ADMIN_SESSION_SECRET = "b".repeat(40);
    expect(await verifySessionToken(token)).toBe(false);
  });

  it("ends every session when the password changes", async () => {
    process.env.ADMIN_PASSWORD_HASH = "scrypt:old:hash";
    const token = await createSessionToken();
    expect(await verifySessionToken(token)).toBe(true);
    process.env.ADMIN_PASSWORD_HASH = "scrypt:new:hash";
    expect(await verifySessionToken(token)).toBe(false);
    delete process.env.ADMIN_PASSWORD_HASH;
  });

  it("refuses to work with a short secret", async () => {
    process.env.ADMIN_SESSION_SECRET = "short";
    await expect(createSessionToken()).rejects.toThrow();
  });
});

describe("admin password", () => {
  const salt = randomBytes(16);
  const stored = `scrypt:${salt.toString("base64")}:${scryptSync("correct horse battery", salt, 64).toString("base64")}`;

  it("accepts the right password only", async () => {
    expect(await checkAdminPassword("correct horse battery", stored)).toBe(true);
    expect(await checkAdminPassword("wrong password", stored)).toBe(false);
    expect(await checkAdminPassword("", stored)).toBe(false);
    expect(await checkAdminPassword("correct horse battery", undefined)).toBe(false);
    expect(await checkAdminPassword("correct horse battery", "plain-text")).toBe(false);
  });
});
