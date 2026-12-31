import { describe, expect, it } from "vitest";
import { decryptJson, encryptJson } from "@/lib/settings/crypto";
import { applySettingsForm, resolveSettings, SETTING_KEYS, SETTINGS, settingsWarnings, sourceOf, settingDef } from "@/lib/settings/definitions";

describe("settings precedence", () => {
  it("uses the saved value, then the Vercel variable, then the default", () => {
    const env = { LEAD_NOTIFY_TO: "vercel@texiri.com", RESEND_API_KEY: "re_fromvercel123" };
    const r = resolveSettings({ LEAD_NOTIFY_TO: "saved@texiri.com" }, env);
    expect(r.LEAD_NOTIFY_TO).toBe("saved@texiri.com");
    expect(r.RESEND_API_KEY).toBe("re_fromvercel123");
    expect(r.LEAD_FROM).toBe("Texiri Solutions <website@texiri.com>");
    expect(r.COMMUNITY_NOTIFY_TO).toBeUndefined();
  });

  it("treats empty values as not set", () => {
    expect(sourceOf(settingDef("LEAD_NOTIFY_TO"), { LEAD_NOTIFY_TO: " " }, { LEAD_NOTIFY_TO: "" })).toEqual({ source: "default", value: "info@texiri.com" });
  });

  it("describes every setting", () => {
    expect(SETTINGS.map((s) => s.key).sort()).toEqual([...SETTING_KEYS].sort());
    for (const s of SETTINGS) expect(s.description.length).toBeGreaterThan(40);
  });
});

describe("saving the settings form", () => {
  it("validates values and saves only what changed from Vercel", () => {
    const env = { LEAD_NOTIFY_TO: "info@texiri.com" };
    const { next, errors } = applySettingsForm({}, { LEAD_NOTIFY_TO: "info@texiri.com", CAREERS_NOTIFY_TO: "careers@texiri.com", COMMUNITY_NOTIFY_TO: "not an email" }, env);
    expect(next).toEqual({ CAREERS_NOTIFY_TO: "careers@texiri.com" });
    expect(errors.COMMUNITY_NOTIFY_TO).toMatch(/email/);
  });

  it("keeps a secret when its field is left empty, and replaces it when typed", () => {
    const current = { RESEND_API_KEY: "re_oldkey12345" };
    expect(applySettingsForm(current, { RESEND_API_KEY: "" }, {}).next).toEqual(current);
    expect(applySettingsForm(current, { RESEND_API_KEY: "re_newkey67890" }, {}).next).toEqual({ RESEND_API_KEY: "re_newkey67890" });
    expect(applySettingsForm(current, { RESEND_API_KEY: "wrong" }, {}).errors.RESEND_API_KEY).toMatch(/re_/);
  });

  it("removes a saved value when cleared", () => {
    expect(applySettingsForm({ SHEETS_WEBHOOK_SECRET: "x".repeat(20) }, { clear_SHEETS_WEBHOOK_SECRET: "on", SHEETS_WEBHOOK_SECRET: "" }, {}).next).toEqual({});
  });

  it("requires https addresses", () => {
    expect(applySettingsForm({}, { SHEETS_WEBHOOK_URL: "http://script.google.com/x" }, {}).errors.SHEETS_WEBHOOK_URL).toBeDefined();
    expect(applySettingsForm({}, { SHEETS_WEBHOOK_URL: "https://script.google.com/macros/s/abc/exec" }, {}).errors).toEqual({});
  });
});

describe("SEO and analytics settings", () => {
  it("accepts a GA4 ID and verification codes", () => {
    const form = { NEXT_PUBLIC_GA_ID: "G-AB12CD34EF", NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: "abcDEF123_-abcDEF123_-abcDEF123_-abcDEF1234", NEXT_PUBLIC_BING_SITE_VERIFICATION: "0123456789ABCDEF0123456789ABCDEF" };
    expect(applySettingsForm({}, form, {})).toEqual({ next: form, errors: {} });
  });

  it("refuses a whole meta tag, an old Universal Analytics ID and script injection", () => {
    const tag = '<meta name="google-site-verification" content="abc" />';
    const { next, errors } = applySettingsForm({}, { NEXT_PUBLIC_GA_ID: "UA-12345-1", NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: tag, NEXT_PUBLIC_BING_SITE_VERIFICATION: tag }, {});
    expect(next).toEqual({});
    expect(Object.keys(errors)).toHaveLength(3);
    expect(applySettingsForm({}, { NEXT_PUBLIC_GA_ID: "G-1234');alert(1)//" }, {}).errors.NEXT_PUBLIC_GA_ID).toBeDefined();
  });
});

describe("warnings", () => {
  it("flags combinations that break the forms", () => {
    const w = settingsWarnings(resolveSettings({ TURNSTILE_SECRET_KEY: "0x4AAAAAAAsecret" }, {}));
    expect(w.some((x) => x.includes("every form"))).toBe(true);
    expect(w.some((x) => x.includes("Neither email"))).toBe(true);
    expect(settingsWarnings(resolveSettings({ RESEND_API_KEY: "re_abcdefgh12" }, {}))).toEqual([]);
  });
});

describe("encryption at rest", () => {
  it("round-trips, and refuses another key or a tampered file", () => {
    const text = encryptJson({ values: { RESEND_API_KEY: "re_secret123" } }, "key-one");
    expect(text).not.toContain("re_secret123");
    expect(decryptJson(text, "key-one")).toEqual({ values: { RESEND_API_KEY: "re_secret123" } });
    expect(decryptJson(text, "key-two")).toBeNull();
    const parsed = JSON.parse(text);
    parsed.data = Buffer.from("tampered").toString("base64");
    expect(decryptJson(JSON.stringify(parsed), "key-one")).toBeNull();
  });
});
