"use client";

import { useActionState, useState } from "react";
import { saveSettings, type SettingsState } from "@/app/admin/actions";
import { DEPLOYMENT_SETTINGS, SETTING_GROUPS, SETTINGS, type SettingGroup, type SettingKey, type SettingSource } from "@/lib/settings/definitions";
import type { SettingsView } from "@/lib/settings/view";

const sourceText: Record<SettingSource, string> = {
  saved: "Saved here",
  vercel: "From Vercel",
  default: "Default",
  unset: "Not set",
};
const sourceTone: Record<SettingSource, string> = {
  saved: "bg-accent text-ink",
  vercel: "bg-navy-900 text-on-navy",
  default: "border border-rule bg-ground text-ink",
  unset: "border border-dashed border-rule bg-ground text-muted",
};

const envNames: Record<string, string> = { production: "Production (the live site)", preview: "Preview deployments", development: "Vercel development", local: "This computer (local)" };

/** The settings tab: every admin setting with its description. Saving takes effect at once, without a deployment. */
export function SettingsForm({ view, saved, readOnly }: { view: SettingsView; saved: boolean; readOnly: boolean }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, null);
  const byKey = Object.fromEntries(view.settings.map((s) => [s.key, s]));
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(view.settings.map((s) => [s.key, s.value])));
  const [clear, setClear] = useState<Record<string, boolean>>({});
  const groups = Object.keys(SETTING_GROUPS) as SettingGroup[];

  return (
    <form action={action} noValidate className="flex flex-col gap-[clamp(2rem,4vw,3rem)] pb-32">
      <div className="flex flex-col gap-3">
        <p className="m-0 max-w-[72ch] text-muted">
          These settings apply to <strong>{envNames[view.environment] ?? view.environment}</strong> only; each environment keeps its own. Changes take effect <strong>as soon as you save, without a new deployment</strong>. A setting you haven&apos;t saved here uses the value in Vercel&apos;s environment variables, if there is one. Secret keys are stored encrypted and never shown again after saving.
        </p>
        <p className="m-0 text-sm text-muted">Last saved: {view.updatedAt ? new Date(view.updatedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "never"}</p>
        {readOnly && <Note tone="error">Storage isn&apos;t configured on this deployment (BLOB_READ_WRITE_TOKEN), so settings can&apos;t be saved. The values below come from Vercel.</Note>}
        {saved && !state && <Note>Saved. The new settings are in use now.</Note>}
        {view.warnings.map((w) => <Note key={w} tone="error">{w}</Note>)}
      </div>

      {groups.map((g) => (
        <fieldset key={g} className="m-0 border-0 border-t-2 border-ink p-0 pt-6">
          <legend className="float-left m-0 w-full p-0 text-[clamp(1.5rem,2.6vw,2rem)] font-extrabold">{SETTING_GROUPS[g].title}</legend>
          <p className="clear-both mb-0 mt-2 max-w-[72ch] pt-2 text-[15px] text-muted">{SETTING_GROUPS[g].intro}</p>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {SETTINGS.filter((d) => d.group === g).map((def) => {
              const v = byKey[def.key];
              const id = `setting-${def.key}`;
              const error = state?.errors?.[def.key as SettingKey];
              const describedBy = `${id}-desc${error ? ` ${id}-error` : ""}`;
              const common = {
                id, name: def.key, disabled: readOnly || clear[def.key], "aria-describedby": describedBy, "aria-invalid": error ? true : undefined,
                className: "min-h-11 w-full border-2 border-rule bg-ground px-3 font-normal disabled:opacity-50",
              };
              return (
                <div key={def.key} className="flex flex-col gap-2 border-2 border-hairline p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor={id} className="font-bold">{def.label}</label>
                    <span className={`px-2 py-0.5 text-xs font-bold uppercase tracking-[0.04em] ${sourceTone[v.source]}`}>{sourceText[v.source]}</span>
                  </div>
                  <code className="text-xs text-muted">{def.key}</code>
                  {def.kind === "select" ? (
                    <select {...common} value={values[def.key] ?? ""} onChange={(e) => setValues({ ...values, [def.key]: e.target.value })}>
                      {def.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : def.kind === "secret" ? (
                    <input {...common} type="password" autoComplete="new-password" value={values[def.key] ?? ""} onChange={(e) => setValues({ ...values, [def.key]: e.target.value })}
                      placeholder={v.hint ? `Set (${v.hint}). Type a new value to replace it` : "Not set. Paste the key"} />
                  ) : (
                    <input {...common} type={def.kind === "email" ? "email" : def.kind === "url" ? "url" : "text"} value={values[def.key] ?? ""}
                      onChange={(e) => setValues({ ...values, [def.key]: e.target.value })} placeholder={def.placeholder} spellCheck={false} />
                  )}
                  {error && <p id={`${id}-error`} className="m-0 text-sm font-bold text-accent-800">{error}</p>}
                  <p id={`${id}-desc`} className="m-0 text-sm text-muted">
                    {def.description}
                    {v.vercelHint && <> Vercel value: <span className="font-mono">{v.vercelHint}</span>.</>}
                    {def.kind !== "secret" && " Leave empty to use the Vercel value or default."}
                  </p>
                  {v.source === "saved" && (
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name={`clear_${def.key}`} checked={Boolean(clear[def.key])} disabled={readOnly} onChange={(e) => setClear({ ...clear, [def.key]: e.target.checked })} className="size-4" />
                      Remove the saved value{v.vercelHint ? " and use the Vercel value" : ""}
                    </label>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}

      <section aria-labelledby="deploy-h" className="border-t-2 border-ink pt-6">
        <h2 id="deploy-h" className="m-0 text-[clamp(1.5rem,2.6vw,2rem)]">Set in Vercel only</h2>
        <p className="mb-0 mt-2 max-w-[72ch] text-[15px] text-muted">These stay in Vercel (Project → Settings → Environment Variables), because the site needs them before it can read the settings above, or they are fixed when the site is built. Changing one needs a redeploy.</p>
        <dl className="m-0 mt-6 grid gap-4 lg:grid-cols-2">
          {DEPLOYMENT_SETTINGS.map((d) => {
            const v = view.deployment.find((x) => x.key === d.key);
            return (
              <div key={d.key} className="flex flex-col gap-1 border-2 border-dashed border-rule p-4">
                <dt className="flex flex-wrap items-center justify-between gap-2 font-bold">{d.label}<span className="text-sm font-normal">{v?.set ? (v.value ? <code>{v.value}</code> : "Set") : "Not set"}</span></dt>
                <dd className="m-0"><code className="text-xs text-muted">{d.key}</code><p className="m-0 mt-1 text-sm text-muted">{d.description}</p></dd>
              </div>
            );
          })}
        </dl>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t-4 border-accent bg-navy-900 text-on-navy">
        <div className="container-content flex flex-wrap items-center justify-between gap-3 py-4">
          <p className="m-0 text-sm" role="status" aria-live="polite">{pending ? "Saving…" : state?.message ?? "Changes take effect as soon as you save."}</p>
          <button type="submit" disabled={readOnly || pending} className="min-h-12 bg-accent px-5 font-extrabold text-ink disabled:opacity-40">Save settings</button>
        </div>
      </div>
    </form>
  );
}

function Note({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "error" }) {
  return <p className={`m-0 border-l-4 px-4 py-3 ${tone === "error" ? "border-accent-700 bg-accent-100" : "border-navy-900 bg-surface"}`}>{children}</p>;
}
