import Link from "next/link";
import { redirect } from "next/navigation";
import { PhotoAdmin } from "@/components/admin/PhotoAdmin";
import { RoleForm } from "@/components/admin/RoleForm";
import { RolesAdmin } from "@/components/admin/RolesAdmin";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { Note, secondaryButton, sectionTitle } from "@/components/admin/styles";
import { isAdmin } from "@/lib/admin/guard";
import { readManifestFresh, storageDriver } from "@/lib/photos/store";
import { readRolesFresh } from "@/lib/roles/store";
import { buildSettingsView } from "@/lib/settings/view";
import { logout } from "./actions";

const tabs = [
  { id: "photos", label: "Photos", href: "/admin/" },
  { id: "jobs", label: "Job openings", href: "/admin/?tab=jobs" },
  { id: "settings", label: "Settings", href: "/admin/?tab=settings" },
] as const;

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string; saved?: string; edit?: string; done?: string }> }) {
  // middleware.ts already redirects signed-out visitors; this is the second check.
  if (!(await isAdmin())) redirect("/admin/login/");
  const { tab: tabParam, saved, edit, done } = await searchParams;
  const tab = tabParam === "settings" || tabParam === "jobs" ? tabParam : "photos";
  const storage = storageDriver();

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="m-0 text-h2">Website admin</h1>
        <form action={logout}><button type="submit" className={secondaryButton}>Sign out</button></form>
      </div>
      <nav aria-label="Admin sections" className="mt-6 flex gap-1 overflow-x-auto border-b border-rule">
        {tabs.map((t) => (
          <Link key={t.id} href={t.href} aria-current={tab === t.id ? "page" : undefined}
            className={`flex min-h-12 flex-none items-center rounded-t-control border-b-[3px] px-4 font-extrabold no-underline outline-offset-[-3px] sm:px-5 ${tab === t.id ? "border-accent text-ink" : "border-transparent text-muted hover:bg-ink/5 hover:text-ink"}`}>
            {t.label}
          </Link>
        ))}
      </nav>
      <div className="mt-8">
        {tab === "settings" ? <SettingsTab saved={saved === "1"} readOnly={storage === "none"} />
          : tab === "jobs" ? <RolesTab edit={edit} done={done} readOnly={storage === "none"} />
          : <PhotosTab storage={storage} />}
      </div>
    </>
  );
}

async function PhotosTab({ storage }: { storage: ReturnType<typeof storageDriver> }) {
  // A storage outage or an unreadable manifest shouldn't take the other tabs down with it.
  const manifest = await readManifestFresh().catch((e: unknown) => {
    console.error("[photos] admin couldn't read the manifest:", e);
    return null;
  });
  if (!manifest) {
    return (
      <div className="max-w-[64ch]"><Note role="alert" tone="error">
        The published photos couldn&apos;t be read just now, so they can&apos;t be edited. Try again in a few minutes. If it keeps happening, ask the developer to check the photo storage (the details are in the Vercel logs). Job openings and Settings still work.
      </Note></div>
    );
  }
  return (
    <>
      <h2 className={`m-0 ${sectionTitle}`}>Website photos</h2>
      <p className="mb-0 mt-3 max-w-[64ch] text-muted">
        Upload, choose and caption the photos on the website. Changes stay a draft on this device until you press <strong>Publish changes</strong>; the site then updates within a few seconds. Photos are resized and their location data removed before upload.
      </p>
      <p className="mb-0 mt-2 text-sm text-muted">Last published: {manifest.version === 0 ? "never (built-in photos)" : new Date(manifest.updatedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</p>
      <div className="mt-10"><PhotoAdmin initial={manifest} storage={storage} /></div>
    </>
  );
}

async function SettingsTab({ saved, readOnly }: { saved: boolean; readOnly: boolean }) {
  const view = await buildSettingsView();
  return (
    <>
      <h2 className={`m-0 ${sectionTitle}`}>Settings</h2>
      <div className="mt-3"><SettingsForm key={view.updatedAt ?? "none"} view={view} saved={saved} readOnly={readOnly} /></div>
    </>
  );
}

async function RolesTab({ edit, done, readOnly }: { edit?: string; done?: string; readOnly: boolean }) {
  const doc = await readRolesFresh();
  const role = edit && edit !== "new" ? doc.roles.find((r) => r.id === edit) : undefined;
  if (edit && edit !== "new" && !role) redirect("/admin/?tab=jobs");
  return (
    <>
      <h2 className={`m-0 ${sectionTitle}`}>Job openings</h2>
      <p className="mb-0 mt-3 max-w-[64ch] text-muted">
        Post, edit, hide and delete the job openings on the Careers page. Each change is saved at once, and the page updates within a few seconds. Every published job opening gets its own page with an application form; applications are emailed with the CV attached to the inbox set under <Link href="/admin/?tab=settings">Settings → Job applications go to</Link>.
      </p>
      <p className="mb-0 mt-2 text-sm text-muted">Last saved: {doc.version === 0 ? "never (built-in job openings)" : new Date(doc.updatedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</p>
      <div className="mt-8">
        {edit ? <RoleForm key={`${edit}-${doc.version}`} role={role ?? null} teams={doc.teams} version={doc.version} readOnly={readOnly} />
          : <RolesAdmin doc={doc} done={done} readOnly={readOnly} />}
      </div>
    </>
  );
}
