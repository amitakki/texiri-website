"use client";

import { ArrowLeft, ArrowRight, ImageUp, Star, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { IconButton, iconControl, Tip } from "./IconButton";
import { publish } from "@/app/admin/actions";
import { LIMITS, type PhotoSection } from "@/lib/photos/limits";
import * as ops from "@/lib/photos/ops";
import { manifestProblems, realCount, spotLabels, type CsrEvent, type Photo, type PhotoManifest, type PhotoSet, type PortraitKey, type SpotKey } from "@/lib/photos/schema";
import { Badge, PhotoCard, smallButton } from "./PhotoCard";
import { rejectReason, uploadPhoto, type Storage } from "./upload";

const DRAFT_KEY = "texiri-photo-draft";
type Saved = { baseVersion: number; draft: PhotoManifest };

const sectionTitles: Record<string, string> = {
  life: "Life at Texiri", office: "Office building", learners: "Shambhavi 108 learners", founder: "Founder portrait", santosh: "Santosh portrait", csrEvents: "CSR events",
};

/** The photo admin: a draft of the whole manifest, edited here and published in one go. */
export function PhotoAdmin({ initial, storage }: { initial: PhotoManifest; storage: Storage }) {
  const [base, setBase] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [restored, setRestored] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; lines: string[] } | null>(null);
  const loaded = useRef(false);
  // The latest draft, so edits made after an upload (await) never work on a stale copy.
  const latest = useRef(draft);
  latest.current = draft;

  // Restore an unpublished draft from this device, if it was based on the version that is live now.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Saved | null;
      if (saved && saved.baseVersion === initial.version) {
        setDraft(saved.draft);
        setRestored(true);
      } else if (saved) localStorage.removeItem(DRAFT_KEY);
    } catch { /* a broken draft is ignored */ }
    loaded.current = true;
  }, [initial.version]);

  useEffect(() => {
    if (!loaded.current) return;
    if (JSON.stringify(draft) === JSON.stringify(base)) localStorage.removeItem(DRAFT_KEY);
    else localStorage.setItem(DRAFT_KEY, JSON.stringify({ baseVersion: base.version, draft } satisfies Saved));
  }, [draft, base]);

  const changed = useMemo(
    () => (Object.keys(sectionTitles) as (keyof PhotoManifest)[]).filter((k) => JSON.stringify(draft[k]) !== JSON.stringify(base[k])),
    [draft, base],
  );
  const problems = useMemo(() => manifestProblems(draft), [draft]);
  const readOnly = storage === "none";

  /** Applies an edit; a broken limit (ops.LimitError) shows its message instead. Returns false when refused. */
  const apply = (fn: (d: PhotoManifest) => PhotoManifest, quiet = false) => {
    try {
      const next = fn(latest.current);
      latest.current = next;
      setDraft(next);
      if (!quiet) setNotice(null);
      return true;
    } catch (e) {
      setNotice({ tone: "error", lines: [e instanceof Error ? e.message : String(e)] });
      return false;
    }
  };
  const edit = (id: string) => (patch: Partial<Pick<Photo, "alt" | "caption" | "consent">>) => apply((d) => ops.updatePhoto(d, id, patch));

  /** Checks, prepares and uploads files one by one, then adds them to the draft with `add`. */
  async function handleFiles(files: File[], section: PhotoSection, room: number, add: (d: PhotoManifest, photos: Photo[]) => PhotoManifest) {
    const errors: string[] = [];
    const usable = files.filter((f) => {
      const reason = rejectReason(f);
      if (reason) errors.push(reason);
      return !reason;
    });
    if (usable.length > room) {
      errors.push(room <= 0 ? "This section is full: remove a photo first." : `Only ${room} more photo${room === 1 ? "" : "s"} fit here, so ${usable.length - room} file${usable.length - room === 1 ? " was" : "s were"} not uploaded.`);
      usable.splice(Math.max(room, 0));
    }
    const photos: Photo[] = [];
    for (const [i, file] of usable.entries()) {
      setBusy(`Uploading ${i + 1} of ${usable.length}: ${file.name}`);
      try {
        photos.push(await uploadPhoto(file, section, storage));
      } catch (e) {
        errors.push(e instanceof Error ? e.message : `${file.name}: the upload failed.`);
      }
    }
    setBusy(null);
    if (photos.length && !apply((d) => add(d, photos), true)) return;
    const done = photos.length ? [`${photos.length} photo${photos.length === 1 ? "" : "s"} uploaded. Tick consent on each (portraits also need a caption and alt text), then publish.`] : [];
    setNotice({ tone: errors.length ? "error" : "ok", lines: [...done, ...errors] });
  }

  async function onPublish() {
    setBusy("Publishing…");
    const res = await publish(JSON.stringify(draft), base.version);
    setBusy(null);
    if (res.ok) {
      setBase(res.manifest);
      setDraft(res.manifest);
      setRestored(false);
      localStorage.removeItem(DRAFT_KEY);
      setNotice({ tone: "ok", lines: ["Published. The website shows the changes within a few seconds."] });
    } else {
      setNotice({ tone: "error", lines: res.problems });
    }
  }

  function onDiscard() {
    if (!window.confirm("Discard all unpublished changes? Photos uploaded since the last publish are deleted from storage later.")) return;
    setDraft(base);
    setRestored(false);
    setNotice(null);
  }

  const ctx: SectionProps = { draft, apply, edit, handleFiles, readOnly, busy: busy !== null };

  return (
    <div className="flex flex-col gap-[clamp(2.5rem,5vw,4rem)] pb-48">
      {readOnly && <Callout tone="error">Photo storage isn&apos;t configured on this deployment (BLOB_READ_WRITE_TOKEN), so nothing can be uploaded or published. The site shows the built-in photos.</Callout>}
      {restored && changed.length > 0 && <Callout>Your unpublished changes from last time are restored.</Callout>}
      <LifeSection {...ctx} />
      <SpotSection {...ctx} spot="office" where="About → Our story, and Contact → Offices" />
      <SpotSection {...ctx} spot="learners" where="the Shambhavi 108 page" />
      <PortraitSection {...ctx} />
      <CsrSection {...ctx} />

      <div className="fixed inset-x-0 bottom-0 z-40 border-t-4 border-accent bg-navy-900 text-on-navy">
        <div className="container-content flex flex-col gap-3 py-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-1 text-sm" role="status" aria-live="polite">
            {busy ? <strong>{busy}</strong> : (
              <>
                <strong>{changed.length ? `Unpublished changes: ${changed.map((k) => sectionTitles[k]).join(", ")}` : "No unpublished changes"}</strong>
                {notice && <ul className={`m-0 list-none p-0 ${notice.tone === "error" ? "text-accent-300" : "text-on-navy"}`}>{notice.lines.map((l) => <li key={l}>{l}</li>)}</ul>}
                {problems.length > 0 && (
                  <details className="text-accent-300">
                    <summary className="cursor-pointer">{problems.length} thing{problems.length === 1 ? "" : "s"} to fix before publishing</summary>
                    <ul className="m-0 mt-1 max-h-40 overflow-auto pl-5">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
                  </details>
                )}
              </>
            )}
          </div>
          <div className="flex flex-none gap-3">
            <button type="button" onClick={onDiscard} disabled={!changed.length || busy !== null} className="min-h-12 border-2 border-on-navy px-4 font-extrabold disabled:opacity-40">Discard changes</button>
            <button type="button" onClick={onPublish} disabled={readOnly || problems.length > 0 || busy !== null} className="min-h-12 bg-accent px-5 font-extrabold text-ink disabled:opacity-40">Publish changes</button>
          </div>
        </div>
      </div>
    </div>
  );
}

type SectionProps = {
  draft: PhotoManifest;
  apply: (fn: (d: PhotoManifest) => PhotoManifest) => boolean;
  edit: (id: string) => (patch: Partial<Pick<Photo, "alt" | "caption" | "consent">>) => void;
  handleFiles: (files: File[], section: PhotoSection, room: number, add: (d: PhotoManifest, photos: Photo[]) => PhotoManifest) => Promise<void>;
  readOnly: boolean;
  busy: boolean;
};

function Panel({ id, title, intro, children }: { id: string; title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-h`} className="border-t-2 border-ink pt-6">
      <h2 id={`${id}-h`} className="m-0 text-[clamp(1.5rem,2.6vw,2rem)]">{title}</h2>
      <div className="mt-2 max-w-[72ch] text-[15px] text-muted">{intro}</div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Callout({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "error" }) {
  return <p className={`m-0 border-l-4 px-4 py-3 ${tone === "error" ? "border-accent-700 bg-accent-100" : "border-navy-900 bg-surface"}`}>{children}</p>;
}

function UploadButton({ label, multiple = true, disabled, small, ariaLabel, onFiles }: { label: string; multiple?: boolean; disabled?: boolean; small?: boolean; ariaLabel?: string; onFiles: (files: File[]) => void }) {
  return (
    <label className={`inline-flex items-center bg-accent font-extrabold text-ink ${small ? "min-h-10 px-3 text-sm" : "min-h-12 px-5"} ${disabled ? "pointer-events-none opacity-40" : "cursor-pointer hover:bg-accent-600"} focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-ink`}>
      {label}
      <input type="file" className="sr-only" aria-label={ariaLabel} accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" multiple={multiple} disabled={disabled}
        onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) onFiles(files); }} />
    </label>
  );
}

/** UploadButton as an icon control, for Replace on a photo card. */
function IconUpload({ tip, ariaLabel, disabled, onFiles }: { tip: string; ariaLabel: string; disabled?: boolean; onFiles: (files: File[]) => void }) {
  return (
    <label className={`${iconControl()} ${disabled ? "pointer-events-none opacity-40" : "cursor-pointer"} focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-ink`}>
      <ImageUp className="size-[18px]" aria-hidden="true" strokeWidth={2.25} />
      <Tip>{tip}</Tip>
      <input type="file" className="sr-only" aria-label={ariaLabel} accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" disabled={disabled}
        onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) onFiles(files); }} />
    </label>
  );
}

function Counter({ children }: { children: ReactNode }) {
  return <span className="text-sm font-bold">{children}</span>;
}

// --- Photo sets: Life at Texiri slots, office building, Shambhavi 108 -----------------------------------------

function LifeSection(props: SectionProps) {
  return (
    <Panel id="life" title="Life at Texiri" intro={<>Shown on the Careers page as six fixed slots, <strong>the first one large</strong>. Each slot has a caption and up to {LIMITS.setMax} photos, shown as a carousel (visitors swipe or use the arrows). The first photo in a slot is shown first. Photos need no caption of their own: the slot&apos;s caption describes them. Tick consent on each photo.</>}>
      <div className="flex flex-col gap-6">
        {props.draft.life.map((set, i) => <SetEditor key={set.id} {...props} set={set} name={`Slot ${i + 1}${i === 0 ? " (large)" : ""}`} section={i === 0 ? "featured" : "life"} />)}
      </div>
    </Panel>
  );
}

function SpotSection(props: SectionProps & { spot: SpotKey; where: string }) {
  const { spot, where, draft } = props;
  return (
    <Panel id={spot} title={spotLabels[spot]} intro={<>Shown on {where}, as a carousel of up to {LIMITS.setMax} photos with one caption underneath. The first photo is shown first. Tick consent on each photo.</>}>
      <SetEditor {...props} set={draft[spot]} name={spotLabels[spot]} section={spot} />
    </Panel>
  );
}

/** One photo set: its caption, then its photos in carousel order with Replace, reorder and Remove. */
function SetEditor({ set, name, section, apply, edit, handleFiles, readOnly, busy }: SectionProps & { set: PhotoSet; name: string; section: PhotoSection | "featured" }) {
  const room = ops.setRoom(set);
  const count = realCount(set);
  const label = `${name}: ${set.caption.trim() || "no caption"}`;
  const uploadSection: PhotoSection = section === "featured" ? "life" : section;
  return (
    <article aria-label={label} className="border-2 border-ink p-4">
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex min-w-[min(100%,22rem)] flex-1 flex-col gap-1 text-sm font-bold">
          {name}: caption
          <input className="min-h-10 border-2 border-rule px-2 font-normal" value={set.caption} maxLength={140} disabled={readOnly}
            onChange={(e) => apply((d) => ops.updateSetCaption(d, set.id, e.target.value))} />
        </label>
        <UploadButton label="Add photos" ariaLabel={`Add photos to ${name}`} disabled={readOnly || busy || room <= 0}
          onFiles={(f) => handleFiles(f, uploadSection, room, (d, photos) => ops.addSetPhotos(d, set.id, photos))} />
        <Counter>{count} of {LIMITS.setMax} photos</Counter>
      </div>
      <ul className="m-0 mt-4 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {set.photos.map((p, i) => (
          <PhotoCard key={p.id} photo={p} label={`${name}, photo ${i + 1}`} section={i === 0 ? section : uploadSection} describe={false} onChange={edit(p.id)}
            badges={!p.placeholder && i === 0 && set.photos.length > 1 ? <Badge tone="accent">Shown first</Badge> : undefined}
            actions={<>
              {p.placeholder ? (
                // The only action on a placeholder, so it keeps its words.
                <UploadButton label="Replace with a photo" small multiple={false} disabled={readOnly || busy} ariaLabel={`Replace ${name}, photo ${i + 1} (placeholder)`}
                  onFiles={(f) => handleFiles(f.slice(0, 1), uploadSection, 1, (d, [photo]) => ops.addSetPhotos(d, set.id, [photo]))} />
              ) : <>
                <IconUpload tip="Replace photo" disabled={readOnly || busy} ariaLabel={`Replace ${name}, photo ${i + 1}`}
                  onFiles={(f) => handleFiles(f.slice(0, 1), uploadSection, 1, (d, [photo]) => ops.replaceSetPhoto(d, set.id, p.id, photo))} />
                <IconButton icon={ArrowLeft} tip="Move earlier" disabled={i === 0} onClick={() => apply((d) => ops.moveSetPhoto(d, set.id, p.id, -1))} label={`Move ${name}, photo ${i + 1} earlier`} />
                <IconButton icon={ArrowRight} tip="Move later" disabled={i === set.photos.length - 1} onClick={() => apply((d) => ops.moveSetPhoto(d, set.id, p.id, 1))} label={`Move ${name}, photo ${i + 1} later`} />
                <IconButton icon={Trash2} tip="Remove photo" danger className="ml-auto" onClick={() => apply((d) => ops.removeSetPhoto(d, set.id, p.id))} label={`Remove ${name}, photo ${i + 1}`} />
              </>}
            </>}
          />
        ))}
      </ul>
    </article>
  );
}

// --- Portraits -----------------------------------------------------------------------------------------------

function PortraitSection({ draft, edit, handleFiles, readOnly, busy }: SectionProps) {
  const people: [PortraitKey, string][] = [["founder", "Muttu Sarashetti (Founder and CEO)"], ["santosh", "Santosh S Angadi (CRO)"]];
  return (
    <Panel id="portraits" title="Leadership portraits" intro={<>Shown on About → Leadership (and the founder also on the RE-FX page). <strong>One photo per person</strong>: uploading a new one replaces the current one, and the old photo is deleted a day after you publish. Portrait format (4:5), head and shoulders.</>}>
      <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {people.map(([key, name]) => (
          <PhotoCard key={key} photo={draft[key]} label={name} section="portrait" onChange={edit(draft[key].id)} badges={<Badge>{name.split(" (")[0]}</Badge>}
            actions={<UploadButton label="Replace photo" multiple={false} disabled={readOnly || busy}
              onFiles={(f) => handleFiles(f.slice(0, 1), "portrait", 1, (d, [photo]) => ops.replacePortrait(d, key, photo))} />}
          />
        ))}
      </ul>
    </Panel>
  );
}

// --- CSR events ----------------------------------------------------------------------------------------------

function CsrSection(props: SectionProps) {
  const { draft, apply, readOnly } = props;
  return (
    <Panel id="csr" title="CSR events" intro={<>Shown on the CSR page (/about/csr/), newest first; the newest event&apos;s cover also appears on the About page. Each event needs {LIMITS.csrMin}–{LIMITS.csrMax} photos to be shown; <strong>the first photo is the cover</strong>. Photos need no caption: the event&apos;s title and summary describe them, and screen readers hear &ldquo;event title, date, photo 2 of 4&rdquo;. Tick consent on each photo. The CSR page goes live when you publish the first real event that is shown.</>}>
      <button type="button" className={`${smallButton} mb-6`} disabled={readOnly} onClick={() => apply((d) => ops.addCsrEvent(d, crypto.randomUUID()))}>+ Add event</button>
      <div className="flex flex-col gap-8">
        {draft.csrEvents.map((e) => (e.placeholder ? <ExampleEvent key={e.id} event={e} {...props} /> : <CsrEventEditor key={e.id} event={e} {...props} />))}
        {draft.csrEvents.length === 0 && <p className="m-0 text-muted">No events yet.</p>}
      </div>
    </Panel>
  );
}

function ExampleEvent({ event, apply, readOnly }: SectionProps & { event: CsrEvent }) {
  return (
    <article className="flex flex-wrap items-center justify-between gap-3 border-2 border-dashed border-rule bg-surface p-4">
      <p className="m-0 max-w-[60ch] text-sm"><strong>Example event</strong> ({event.photos[0]?.caption ?? "placeholder"}). Shown on preview sites only until a real event is published; never next to real events.</p>
      <button type="button" className={smallButton} disabled={readOnly} onClick={() => apply((d) => ops.removeCsrEvent(d, event.id))}>Delete example</button>
    </article>
  );
}

function CsrEventEditor({ event: e, apply, edit, handleFiles, readOnly, busy }: SectionProps & { event: CsrEvent }) {
  const set = (patch: Parameters<typeof ops.updateCsrEvent>[2]) => apply((d) => ops.updateCsrEvent(d, e.id, patch));
  const room = ops.csrRoom(e);
  const name = e.title.trim() || "New event";
  const input = "min-h-10 border-2 border-rule px-2 font-normal";
  return (
    <article aria-label={`CSR event: ${name}`} className="border-2 border-ink p-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-bold">Title<input className={input} value={e.title} maxLength={120} onChange={(x) => set({ title: x.target.value })} /></label>
        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1 text-sm font-bold">Date<input type="date" className={input} value={e.date} onChange={(x) => set({ date: x.target.value })} /></label>
          <label className="flex flex-col gap-1 text-sm font-bold">Place<input className={input} value={e.place} maxLength={80} onChange={(x) => set({ place: x.target.value })} /></label>
        </div>
        <label className="flex flex-col gap-1 text-sm font-bold md:col-span-2">Summary (two or three sentences)<textarea className={`${input} py-1`} rows={3} maxLength={900} value={e.summary} onChange={(x) => set({ summary: x.target.value })} /></label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" className="size-4" checked={!e.hidden} onChange={(x) => set({ hidden: !x.target.checked })} />Show on the site</label>
        <UploadButton label="Upload photos" disabled={readOnly || busy || room <= 0} onFiles={(f) => handleFiles(f, "csr", room, (d, photos) => ops.addCsrPhotos(d, e.id, photos))} />
        <Counter>{e.photos.length} of {LIMITS.csrMax} photos{e.photos.length < LIMITS.csrMin ? ` · needs at least ${LIMITS.csrMin} to be shown` : ""}</Counter>
        <button type="button" className={`${smallButton} ml-auto`} onClick={() => { if (window.confirm(`Delete the event "${name}" and its photos when you publish?`)) apply((d) => ops.removeCsrEvent(d, e.id)); }}>Delete event</button>
      </div>
      {e.photos.length > 0 && (
        <ul className="m-0 mt-4 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {e.photos.map((p, i) => (
            <PhotoCard key={p.id} photo={p} label={`${name}, photo ${i + 1}`} section={i === 0 ? "featured" : "csr"} describe={false} onChange={edit(p.id)}
              badges={i === 0 ? <Badge tone="accent">Cover</Badge> : undefined}
              actions={<>
                <IconButton icon={Star} tip="Make cover" disabled={i === 0} onClick={() => apply((d) => ops.makeCsrCover(d, e.id, p.id))} label={`Make photo ${i + 1} the cover of ${name}`} />
                <IconButton icon={ArrowLeft} tip="Move earlier" disabled={i === 0} onClick={() => apply((d) => ops.moveCsrPhoto(d, e.id, p.id, -1))} label={`Move photo ${i + 1} of ${name} earlier`} />
                <IconButton icon={ArrowRight} tip="Move later" disabled={i === e.photos.length - 1} onClick={() => apply((d) => ops.moveCsrPhoto(d, e.id, p.id, 1))} label={`Move photo ${i + 1} of ${name} later`} />
                <IconButton icon={Trash2} tip="Remove photo" danger className="ml-auto" onClick={() => apply((d) => ops.removeCsrPhoto(d, e.id, p.id))} label={`Remove photo ${i + 1} of ${name}`} />
              </>}
            />
          ))}
        </ul>
      )}
    </article>
  );
}
