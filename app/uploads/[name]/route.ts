import { readFile } from "node:fs/promises";
import path from "node:path";
import { localUploadsDir, storageDriver } from "@/lib/photos/store";

/**
 * Serves photos uploaded with the local storage driver (npm run dev, e2e tests). On Vercel the photos come from
 * Vercel Blob and this route answers 404.
 */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (storageDriver() !== "local" || !/^[a-z]+-[0-9a-f-]{36}\.(webp|jpg)$/.test(name)) return new Response("Not found", { status: 404 });
  try {
    const data = await readFile(path.join(localUploadsDir(), name));
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": name.endsWith(".webp") ? "image/webp" : "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
