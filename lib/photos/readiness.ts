import { SHOW_UNFINISHED } from "@/lib/pages";
import { getPhotos } from "./store";
import { hasRealCsrEvent } from "./view";

export const CSR_HREF = "/about/csr/";

/**
 * /about/csr/ is ready once the admin has published at least one real, visible CSR event. It depends on the photo
 * manifest, so unlike the other pages in lib/pages.ts it is async.
 * The root layout, footer and sitemap call this on every page (/admin/ included), so a manifest that can't be read
 * hides CSR instead of taking the whole site down with it.
 */
export async function csrReady() {
  try {
    return hasRealCsrEvent(await getPhotos());
  } catch (e) {
    console.error("[photos] couldn't read the manifest; CSR is hidden until it can be:", e);
    return false;
  }
}

/** Shown while unfinished pages are shown (local and preview builds), and on production once ready. */
export async function csrLive() {
  return SHOW_UNFINISHED || (await csrReady());
}
