"use client";

import { getImageProps } from "next/image";
import { useId, type ReactNode } from "react";
import { isBelowMinimum, MIN_SIZE, type PhotoSection } from "@/lib/photos/limits";
import type { Photo } from "@/lib/photos/schema";

/** A 640 px thumbnail from Next's image optimizer, so a page with dozens of camera photos stays light. */
export function thumbnail(src: string) {
  if (src.endsWith(".svg")) return src;
  return getImageProps({ src, alt: "", width: 640, height: 480, quality: 70 }).props.src;
}

export const smallButton = "inline-flex min-h-10 items-center border-2 border-ink bg-ground px-3 text-sm font-bold hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-40";

type Props = {
  photo: Photo;
  /** Short name used in labels, e.g. "Slot 2, photo 3". */
  label: string;
  /** Size rule for the small-photo warning. */
  section: PhotoSection | "featured";
  badges?: ReactNode;
  actions?: ReactNode;
  muted?: boolean;
  /** False for photos in a set or a CSR event: no caption or alt text of their own (the set or event describes them), only consent. */
  describe?: boolean;
  onChange: (patch: Partial<Pick<Photo, "alt" | "caption" | "consent">>) => void;
};

/** One photo on the admin page: thumbnail, caption, alt text, consent and actions. Placeholders are read-only. */
export function PhotoCard({ photo, label, section, badges, actions, muted, describe = true, onChange }: Props) {
  const small = !photo.placeholder && isBelowMinimum(photo, section);
  const min = MIN_SIZE[section];
  // Field ids are per card, so they stay unique however many cards a page has.
  const field = useId();
  return (
    <li className={`flex flex-col gap-3 border-2 p-3 ${muted ? "border-dashed border-rule bg-surface" : "border-ink bg-ground"}`} aria-label={label}>
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnails, already resized by the optimizer URL */}
        <img src={thumbnail(photo.src)} alt="" className="size-full object-cover" loading="lazy" />
        <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">{badges}</div>
      </div>
      {photo.placeholder ? (
        <p className="m-0 text-sm text-muted"><strong>Placeholder illustration:</strong> {photo.caption}. Replace it with a real photo.</p>
      ) : (
        <>
          {small && (
            <p className="m-0 border-l-4 border-accent bg-accent-100 px-2 py-1 text-sm">
              Small photo ({photo.width}×{photo.height}): may look blurry on large screens. Recommended at least {min.width}×{min.height}.
            </p>
          )}
          {describe && <>
          <label className="flex flex-col gap-1 text-sm font-bold" htmlFor={`${field}-caption`}>
            Caption
            <input id={`${field}-caption`} value={photo.caption} maxLength={140} onChange={(e) => onChange({ caption: e.target.value })}
              className="min-h-10 border-2 border-rule px-2 font-normal" placeholder="e.g. Diwali at the Vijayapura office, 2026" />
          </label>
          <label className="flex flex-col gap-1 text-sm font-bold" htmlFor={`${field}-alt`}>
            Description for screen readers (alt text)
            <textarea id={`${field}-alt`} value={photo.alt} maxLength={400} rows={2} onChange={(e) => onChange({ alt: e.target.value })}
              className="border-2 border-rule px-2 py-1 font-normal" placeholder="What the photo shows, for people who can't see it" />
          </label>
          </>}
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={photo.consent} onChange={(e) => onChange({ consent: e.target.checked })} className="mt-1 size-4 flex-none" />
            <span>Everyone recognisable has agreed to be on the website; written parent or school consent for children.</span>
          </label>
        </>
      )}
      {actions && <div className="mt-auto flex flex-wrap gap-2">{actions}</div>}
    </li>
  );
}

export function Badge({ children, tone = "ink" }: { children: ReactNode; tone?: "ink" | "accent" | "muted" }) {
  const tones = { ink: "bg-navy-900 text-on-navy", accent: "bg-accent text-ink", muted: "bg-ground text-ink border border-rule" };
  return <span className={`px-2 py-0.5 text-xs font-bold uppercase tracking-[0.04em] ${tones[tone]}`}>{children}</span>;
}
