#!/usr/bin/env node
// Lists unconfirmed content still in the code (see docs/content-decisions.md).
// `npm run placeholders` reports; `npm run placeholders -- --strict` exits 1 if anything is left (use before launch).
// Photos are managed on /admin/ and stored in the photo manifest, not in the code: add `--manifest` to also count the
// placeholder photos and example CSR events still published (reads Vercel Blob with BLOB_READ_WRITE_TOKEN, otherwise
// PHOTOS_DATA_DIR or .data/).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOTS = ["app", "components", "lib"];
const MARKERS = /placeholder: true|TO VERIFY|TO CONFIRM|CLIENT APPROVAL|CONTENT IN PROGRESS|PLACEHOLDER|<Placeholder|\[X\]|\[(?:Event title|Project title|Member name|Date[^\]]*|Year|Grievance officer|Full postal address)\]/;
const strict = process.argv.includes("--strict");
const withManifest = process.argv.includes("--manifest");
// The built-in photos used until the first publish from /admin/: their placeholders are counted with --manifest.
const SKIP = [join("components", "ui.tsx"), join("lib", "photos", "defaults.ts")];
// Badges whose display depends on the published photo manifest, not on the code: --manifest counts them instead.
// (The CSR page shows "EXAMPLE EVENT" only while no real event is published.)
// The hero carousel and the service figures (ServiceStats) only draw the badge; the sample stats themselves are flagged in lib/hero-services.ts and lib/company.ts.
const SKIP_LINES = [[join("components", "HeroCarousel.tsx"), "<Placeholder>SAMPLE</Placeholder>"], [join("components", "practice.tsx"), "<Placeholder>SAMPLE</Placeholder>"], [join("app", "about", "csr", "page.tsx"), "<Placeholder>EXAMPLE EVENT</Placeholder>"]];

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (/\.(tsx?|mjs)$/.test(name)) yield p;
  }
}

const hits = [];
for (const root of ROOTS) {
  for (const file of files(root)) {
    // The Placeholder component itself isn't content; the default photos are checked with --manifest.
    if (SKIP.some((s) => file.endsWith(s))) continue;
    readFileSync(file, "utf8").split(/\r?\n/).forEach((line, i) => {
      if (SKIP_LINES.some(([f, text]) => file.endsWith(f) && line.includes(text))) return;
      const m = line.match(MARKERS);
      if (m) hits.push({ file: relative(".", file).replaceAll("\\", "/"), line: i + 1, marker: m[0], text: line.trim().slice(0, 110) });
    });
  }
}

const byFile = Object.groupBy ? Object.groupBy(hits, (h) => h.file) : hits.reduce((a, h) => ((a[h.file] ??= []).push(h), a), {});
for (const [file, list] of Object.entries(byFile)) {
  console.log(`\n${file}`);
  for (const h of list) console.log(`  ${String(h.line).padStart(4)}  ${h.marker.padEnd(18)} ${h.text}`);
}
console.log(`\n${hits.length} placeholder marker(s) in ${Object.keys(byFile).length} file(s). Track them in docs/content-decisions.md.`);

let photoHits = 0;
if (withManifest) {
  const manifest = await loadManifest();
  if (!manifest) {
    photoHits = 1;
    console.log("\nPhoto manifest: nothing published yet, so the site shows the built-in placeholder photos. Publish from /admin/.");
  } else {
    // Photo sets (Life at Texiri slots, office, Shambhavi 108) show a placeholder until their first real photo.
    const sets = [...manifest.life.map((s, i) => [`Life at Texiri, slot ${i + 1} (${s.caption})`, s]), ["Office building", manifest.office], ["Shambhavi 108", manifest.learners]];
    const photos = [...sets.map(([where, s]) => [where, s.photos[0]]), ["Founder portrait", manifest.founder], ["Santosh portrait", manifest.santosh]];
    const left = photos.filter(([, p]) => p.placeholder).map(([where]) => where);
    const realEvent = manifest.csrEvents.some((e) => !e.placeholder && !e.hidden);
    if (!realEvent) left.push("CSR: no real event published (the CSR page stays hidden on production)");
    photoHits = left.length;
    console.log(`\nPhoto manifest (version ${manifest.version}, published ${manifest.updatedAt}): ${left.length} placeholder(s).`);
    for (const where of left) console.log(`  ${where}`);
  }
}

async function loadManifest() {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { list } = await import("@vercel/blob");
    const { blobs } = await list({ prefix: "content/photos-", limit: 1000 });
    const latest = blobs.sort((a, b) => b.pathname.localeCompare(a.pathname))[0];
    return latest ? (await fetch(latest.url, { cache: "no-store" })).json() : null;
  }
  const file = join(process.env.PHOTOS_DATA_DIR || ".data", "photos.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
}

if (strict && hits.length + photoHits > 0) process.exit(1);
