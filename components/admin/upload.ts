"use client";

import { upload } from "@vercel/blob/client";
import { LIMITS, type PhotoSection } from "@/lib/photos/limits";
import type { Photo } from "@/lib/photos/schema";

export type Storage = "blob" | "local" | "none";

const HEIC = /\.(heic|heif)$/i;
const ACCEPTED_NAME = /\.(jpe?g|png|webp|heic|heif)$/i;

/** Why a file can't be used, or null. HEIC files often have no MIME type on Windows, so the name counts too. */
export function rejectReason(file: File): string | null {
  const typeOk = /^image\/(jpeg|png|webp|heic|heif)$/.test(file.type) || ACCEPTED_NAME.test(file.name);
  if (!typeOk) return `${file.name}: not a JPEG, PNG, WebP or HEIC photo.`;
  if (file.size > LIMITS.fileMaxBytes) return `${file.name}: larger than ${LIMITS.fileMaxBytes / 1024 / 1024} MB.`;
  return null;
}

/**
 * Turns a camera or phone original into the file we store: HEIC converted, rotation applied, long edge at most
 * LIMITS.maxEdge, re-encoded as WebP (JPEG where the browser can't write WebP). Re-encoding through a canvas drops
 * all camera metadata, including the GPS location.
 */
export async function prepareImage(file: File): Promise<{ blob: Blob; width: number; height: number; ext: "webp" | "jpg" }> {
  let bitmap: ImageBitmap;
  if (/heic|heif/i.test(file.type) || HEIC.test(file.name)) {
    const { heicTo } = await import("heic-to/csp");
    bitmap = await heicTo({ blob: file, type: "bitmap" });
  } else {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  }
  const scale = Math.min(1, LIMITS.maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't process photos. Try Chrome, Edge or Safari.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const encode = (type: string, quality: number) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  const webp = await encode("image/webp", 0.88);
  if (webp && webp.type === "image/webp") return { blob: webp, width, height, ext: "webp" };
  const jpeg = await encode("image/jpeg", 0.9);
  if (!jpeg) throw new Error(`${file.name}: the photo couldn't be converted.`);
  return { blob: jpeg, width, height, ext: "jpg" };
}

/** Prepares and uploads one photo, and returns a new manifest entry with an empty caption and alt text. */
export async function uploadPhoto(file: File, section: PhotoSection, storage: Storage): Promise<Photo> {
  const img = await prepareImage(file);
  const name = `${crypto.randomUUID()}.${img.ext}`;
  const contentType = img.ext === "webp" ? "image/webp" : "image/jpeg";
  let src: string;
  if (storage === "blob") {
    const res = await upload(`photos/${section}/${name}`, img.blob, { access: "public", handleUploadUrl: "/admin/api/upload/", contentType });
    src = res.url;
  } else if (storage === "local") {
    const form = new FormData();
    form.set("section", section);
    form.set("file", new File([img.blob], name, { type: contentType }));
    const res = await fetch("/admin/api/upload/", { method: "POST", body: form });
    if (!res.ok) throw new Error(res.status === 401 ? "Your session has ended. Sign in again." : `${file.name}: the upload failed.`);
    src = ((await res.json()) as { url: string }).url;
  } else {
    throw new Error("Photo storage isn't configured.");
  }
  return { id: crypto.randomUUID(), src, width: img.width, height: img.height, alt: "", caption: "", consent: false };
}
