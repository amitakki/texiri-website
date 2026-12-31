"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SiteImage } from "@/components/ui";
import type { Photo } from "@/lib/photos/schema";

const control = "grid size-12 flex-none place-items-center rounded-control border border-on-navy/30 bg-navy-800 text-on-navy hover:bg-navy-700";

/**
 * A captioned photo grid; each photo opens larger in a dialog. With `feature`, the first photo spans two columns and two
 * rows (from md up). Two columns on phones, three from md.
 */
export function PhotoGrid({ photos, label, feature = true }: { photos: Photo[]; label: string; feature?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = open === null ? undefined : photos[open];
  const step = (by: number) => setOpen((i) => (i === null ? i : (i + by + photos.length) % photos.length));

  // The browser keeps focus inside a modal dialog, closes it on Escape and returns focus to the photo afterwards.
  useEffect(() => {
    if (open !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  return (
    <>
      <ul aria-label={label} className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-5 p-0 md:grid-cols-3">
        {photos.map((p, i) => {
          const big = feature && i === 0 && photos.length >= 3;
          return (
            <li key={p.id} className={big ? "col-span-2 flex flex-col md:row-span-2" : "flex flex-col"}>
              <figure className="m-0 flex flex-1 flex-col">
                <div className={`relative ${big ? "flex flex-col md:min-h-0 md:flex-1" : ""}`}>
                  <SiteImage
                    {...p}
                    ratio={big ? "aspect-[4/3] md:aspect-auto" : "aspect-[4/3]"}
                    className={big ? "md:min-h-0 md:flex-1" : ""}
                    sizes={big ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 33vw, 50vw"}
                  />
                  <button type="button" onClick={() => setOpen(i)} aria-haspopup="dialog" aria-label={`Enlarge photo ${i + 1} of ${photos.length}`}
                    className="group absolute inset-0 flex cursor-zoom-in items-start justify-end rounded-card p-2">
                    <span aria-hidden className="grid size-8 place-items-center md:size-9 rounded-control bg-navy-900/75 text-on-navy group-hover:bg-navy-900"><ZoomIn className="size-4.5" /></span>
                  </button>
                </div>
                {p.caption && <figcaption className="mt-2 text-sm text-muted">{p.caption}</figcaption>}
              </figure>
            </li>
          );
        })}
      </ul>
      <dialog ref={dialog} aria-label={label} onClose={() => setOpen(null)}
        onClick={(e) => { if (!(e.target as Element).closest("button")) dialog.current?.close(); }}
        onKeyDown={(e) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); }}
        className="surface-dark m-0 h-dvh max-h-none w-full max-w-none flex-col gap-3 border-0 bg-navy-900 p-3 text-on-navy open:flex md:p-6">
        {photo && (
          <>
            <div className="flex items-center justify-between gap-4">
              <span aria-live="polite" className="text-sm font-semibold">Photo {open! + 1} of {photos.length}</span>
              <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className={control}><X aria-hidden className="size-5" /></button>
            </div>
            <div className="relative min-h-0 flex-1">
              <Image key={photo.id} src={photo.src} alt={photo.alt} fill sizes="100vw" unoptimized={photo.src.endsWith(".svg")} className="object-contain" />
            </div>
            <div className="flex min-h-12 items-center justify-between gap-4">
              {photos.length > 1 && <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={control}><ChevronLeft aria-hidden className="size-5" /></button>}
              <p className="m-0 flex-1 text-center text-[15px] text-on-navy-muted">{photo.caption}</p>
              {photos.length > 1 && <button type="button" onClick={() => step(1)} aria-label="Next photo" className={control}><ChevronRight aria-hidden className="size-5" /></button>}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
