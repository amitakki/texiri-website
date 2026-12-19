import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/guard";
import { LIMITS } from "@/lib/photos/limits";
import { saveLocalUpload, storageDriver } from "@/lib/photos/store";

/**
 * Uploads from the admin page. Photos are resized and converted in the browser first.
 * - Vercel Blob: the browser uploads straight to Blob (no 4.5 MB request limit); this route only issues the
 *   short-lived upload token, and only to a signed-in admin, for WebP/JPEG files under photos/.
 * - Local driver (dev, e2e): the browser posts the file here and it is written to PHOTOS_DATA_DIR/uploads.
 */
const ALLOWED = ["image/webp", "image/jpeg"];
const SECTION = /^(life|office|learners|portrait|csr)$/;

export async function POST(request: Request): Promise<NextResponse> {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const driver = storageDriver();

  if (driver === "blob") {
    try {
      const body = (await request.json()) as HandleUploadBody;
      const result = await handleUpload({
        body,
        request,
        onBeforeGenerateToken: async (pathname) => {
          if (!/^photos\/(life|office|learners|portrait|csr)\/[\w-]+\.(webp|jpg)$/.test(pathname)) throw new Error("Invalid upload path");
          return { allowedContentTypes: ALLOWED, maximumSizeInBytes: LIMITS.fileMaxBytes, addRandomSuffix: true, allowOverwrite: false };
        },
      });
      return NextResponse.json(result);
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed" }, { status: 400 });
    }
  }

  if (driver === "local") {
    const form = await request.formData();
    const file = form.get("file");
    const section = String(form.get("section") ?? "");
    if (!(file instanceof File) || !SECTION.test(section) || !ALLOWED.includes(file.type) || file.size > LIMITS.fileMaxBytes) {
      return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
    }
    const url = await saveLocalUpload(section, await file.arrayBuffer(), file.type === "image/webp" ? "webp" : "jpg");
    return NextResponse.json({ url });
  }

  return NextResponse.json({ error: "Photo storage isn't configured" }, { status: 503 });
}
