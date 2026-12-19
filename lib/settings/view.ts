import { DEPLOYMENT_SETTINGS, SETTINGS, settingsWarnings, sourceOf, resolveSettings, type SettingKey, type SettingSource } from "./definitions";
import { readSavedSettingsFresh, settingsEnvironment } from "./store";

/**
 * What the settings tab shows. Secret values never leave the server: the browser only gets "set" and the last
 * four characters.
 */
export type SettingView = { key: SettingKey; source: SettingSource; value: string; hint?: string; vercelHint?: string };
export type DeploymentView = { key: string; set: boolean; value?: string };
export type SettingsView = { environment: string; updatedAt: string | null; settings: SettingView[]; deployment: DeploymentView[]; warnings: string[] };

const last4 = (v: string) => `ends in …${v.slice(-4)}`;

export async function buildSettingsView(): Promise<SettingsView> {
  const saved = await readSavedSettingsFresh();
  const env = process.env;
  const settings = SETTINGS.map((def): SettingView => {
    const { source, value } = sourceOf(def, saved.values, env);
    const vercel = env[def.key]?.trim();
    if (def.kind === "secret") {
      return { key: def.key, source, value: "", hint: value ? last4(value) : undefined, vercelHint: vercel ? last4(vercel) : undefined };
    }
    return { key: def.key, source, value: value ?? "", vercelHint: vercel || undefined };
  });
  const deployment = DEPLOYMENT_SETTINGS.map((d): DeploymentView => {
    const v = env[d.key]?.trim();
    return { key: d.key, set: Boolean(v), value: d.secret || !v ? undefined : v };
  });
  return { environment: settingsEnvironment(), updatedAt: saved.updatedAt, settings, deployment, warnings: settingsWarnings(resolveSettings(saved.values, env)) };
}
