// The architecture diagram on the SAP data migration page (app/migration/page.tsx): sources → staging and data
// quality → load → S/4HANA, with reconciliation and business sign-off underneath. Tools and load methods named
// here are the ones the page's text names. Nothing is smaller than 22 units, so it stays readable on phones.
// A second, stacked version (640 wide) is drawn for phones, where the wide one would need sideways scrolling.
// Run: node scripts/illustrations-migration.mjs
import { writeFileSync } from "node:fs";
import { C, arrow, circ, cylinder, darr, g, grad, path, rect, rr, shadow, svg, text, tick } from "./illustration-kit.mjs";

const mid = 'text-anchor="middle"';
const TOP = 96, H = 560;

const stage = (x, w, n, label) =>
  circ(x + 24, 48, 22, C.accent) + text(x + 24, 57, String(n), C.navy, 26, 800, mid) + text(x + 60, 58, label, C.ink, 30, 800);

// A column: white card with a navy head (title and subtitle).
const column = (x, w, title, sub) => g(
  shadow(rr(x, TOP, w, H, 18, C.white), "sh2"),
  path(`M${x},${TOP + 104} V${TOP + 18} a18,18 0 0 1 18,-18 h${w - 36} a18,18 0 0 1 18,18 V${TOP + 104} Z`, C.navy),
  text(x + w / 2, TOP + 48, title, C.onNavy, 31, 800, mid),
  text(x + w / 2, TOP + 84, sub, C.onNavyMuted, 22, 600, mid),
);

// A row inside a column: tinted box, title and one line of detail.
const item = (x, y, w, h, title, detail, fill = C.ground, edge = C.accent) => g(
  rr(x, y, w, h, 10, fill),
  rect(x, y + 10, 6, h - 20, edge),
  text(x + 24, y + h / 2 - (detail ? 6 : -9), title, C.ink, 26, 800),
  detail ? text(x + 24, y + h / 2 + 26, detail, C.muted, 22, 600) : "",
);

const rows = (x, w, list, fill, edge) => list.map(([t, d], i) => item(x + 18, TOP + 122 + i * 86, w - 36, 74, t, d, fill, edge)).join("");

// Sources: cylinder, name and two lines.
const sources = [["SAP ECC 6.0", "Standard and", "custom tables", C.navy7], ["Legacy systems", "Non-SAP ERPs and", "databases", C.navy6], ["Excel and CSV", "Spreadsheets kept", "by the business", "#217a52"]]
  .map(([t, a, b, colour], i) => {
    const y = TOP + 122 + i * 144;
    return g(
      rr(48, y, 284, 128, 10, C.ground),
      cylinder(62, y + 30, 56, 68, colour, C.accent3),
      text(134, y + 40, t, C.ink, 24, 800),
      text(134, y + 76, a, C.muted, 22, 600),
      text(134, y + 104, b, C.muted, 22, 600),
    );
  }).join("");

const flow = (x1, x2, label) => arrow(x1, 376, x2, C.accent6, 10, 20) + (label ? text((x1 + x2) / 2, 350, label, C.accent7, 22, 800, mid) : "");

const targets = ["Business partners", "Materials", "GL, open items, balances", "Assets and equipment", "Projects and WBS", "RE-FX contracts"]
  .map((t, i) => {
    const y = TOP + 122 + i * 71;
    return rr(1282, y, 352, 60, 10, C.ground) + tick(1314, y + 30, 16, C.green) + text(1342, y + 39, t, C.ink, 25, 700);
  }).join("");

const out = svg(1672, 941, grad([[0, "#ffffff"], [1, "#ffffff"]], "d"), g(
  stage(30, 320, 1, "Extract"), stage(410, 400, 2, "Cleanse and transform"), stage(870, 330, 3, "Load"), stage(1264, 388, 4, "Go live"),

  column(30, 320, "Source systems", "Where the data is today"), sources,
  column(410, 400, "Syniti ADM / SAP BODS", "Staging and data quality"),
  rows(410, 400, [["Staging area", "A repeatable copy of source data"], ["Profile", "Find gaps and duplicates"], ["Cleanse and enrich", "Fixed with data owners"], ["Map and transform", "Signed mapping and rules"], ["Validate", "Errors go back for correction"]]),
  column(870, 330, "Load layer", "Into the target"),
  rows(870, 330, [["Staging tables", "Migration Cockpit"], ["Simulate", "Check before posting"], ["Migration objects", "Standard SAP content"], ["IDocs and BAPIs", "SAP posting interfaces"], ["Load log", "Errors by record"]], C.aiTint, C.aiInk),
  column(1264, 388, "SAP S/4HANA", "Target system"), targets,

  flow(350, 410), flow(810, 870), flow(1200, 1264),

  // Reconciliation, feeding the next mock load back to staging.
  path("M1458,656 V706", "none", `stroke="${C.accent6}" stroke-width="8" stroke-linecap="round"`),
  path("M1458,724 l-16,-24 h32 Z", C.accent6),
  shadow(rr(410, 726, 1242, 90, 16, C.accent1, `stroke="${C.accent}" stroke-width="4"`), "sh2"),
  text(440, 782, "Reconcile", C.accent7, 34, 800),
  text(640, 781, "Record counts and values: source, staging, target. Mock loads repeat until they match.", C.ink, 24, 700),
  path("M610,726 V682", "none", `stroke="${C.accent6}" stroke-width="8" stroke-linecap="round"`),
  path("M610,662 l-16,24 h32 Z", C.accent6),

  shadow(rr(30, 842, 1622, 74, 14, C.navy), "sh2"),
  text(60, 889, "Business data owners", C.accent3, 30, 800),
  text(408, 888, "agree the rules  •  correct the errors  •  sign off each mock load and the cutover", C.onNavy, 26, 700),
  rect(1, 1, 1670, 939, "none", `stroke="${C.strong}" stroke-width="2"`),
));

writeFileSync("public/images/sap/data-migration-architecture.svg", out);

// ── Phone version: the same four stages, one under the other. Smallest text is 22 units (about 12px on a phone). ──
const HDR = 76, ROW = 72, GAP = 8, PAD = 14, X = 20, W = 600;
const card = (y, n, title, sub, bodyH, body) => g(
  shadow(rr(X, y, W, HDR + bodyH, 14, C.white), "sh2"),
  path(`M${X},${y + HDR} V${y + 14} a14,14 0 0 1 14,-14 h${W - 28} a14,14 0 0 1 14,14 V${y + HDR} Z`, C.navy),
  circ(X + 38, y + 38, 20, C.accent), text(X + 38, y + 47, String(n), C.navy, 26, 800, mid),
  text(X + 74, y + 37, title, C.onNavy, 30, 800), text(X + 74, y + 63, sub, C.onNavyMuted, 22, 600),
  body,
);
const row = (y, t, d, fill, edge) => g(rr(X + 16, y, W - 32, ROW, 10, fill), rect(X + 16, y + 10, 6, ROW - 20, edge), text(X + 40, y + 31, t, C.ink, 26, 800), text(X + 40, y + 59, d, C.muted, 22, 600));
const list = (y, items, fill, edge) => items.map(([t, d], i) => row(y + PAD + HDR + i * (ROW + GAP), t, d, fill, edge)).join("");
const listH = (n) => PAD * 2 + n * ROW + (n - 1) * GAP;

const srcRows = [["SAP ECC 6.0", "Standard and custom tables", C.navy7], ["Legacy systems", "Non-SAP ERPs and databases", C.navy6], ["Excel and CSV", "Spreadsheets kept by the business", "#217a52"]];
const SRC = 80;
const srcBody = (y) => srcRows.map(([t, d, col], i) => {
  const ry = y + HDR + PAD + i * (SRC + GAP);
  return g(rr(X + 16, ry, W - 32, SRC, 10, C.ground), cylinder(X + 32, ry + 14, 46, 54, col, C.accent3), text(X + 98, ry + 36, t, C.ink, 26, 800), text(X + 98, ry + 64, d, C.muted, 22, 600));
}).join("");
const srcH = PAD * 2 + 3 * SRC + 2 * GAP;

const t4 = ["Business partners", "Materials", "GL, open items, balances", "Assets and equipment", "Projects and WBS", "RE-FX contracts"];
const T = 54;
const tgtBody = (y) => t4.map((t, i) => { const ry = y + HDR + PAD + i * (T + GAP); return rr(X + 16, ry, W - 32, T, 10, C.ground) + tick(X + 46, ry + T / 2, 15, C.green) + text(X + 74, ry + T / 2 + 9, t, C.ink, 26, 700); }).join("");
const tgtH = PAD * 2 + 6 * T + 5 * GAP;

const s2 = [["Staging area", "A repeatable copy of source data"], ["Profile", "Find gaps and duplicates"], ["Cleanse and enrich", "Fixed with data owners"], ["Map and transform", "Signed mapping and rules"], ["Validate", "Errors go back for correction"]];
const s3 = [["Staging tables", "Migration Cockpit"], ["Simulate", "Check before posting"], ["Migration objects", "Standard SAP content"], ["IDocs and BAPIs", "SAP posting interfaces"], ["Load log", "Errors by record"]];

let y = 20;
const parts = [];
const stack = (n, title, sub, bodyH, bodyFn) => {
  parts.push(card(y, n, title, sub, bodyH, bodyFn(y)));
  y += HDR + bodyH;
  parts.push(darr(320, y + 6, y + 44, C.accent6, 9, 16));
  y += 52;
};
stack(1, "Source systems", "Where the data is today", srcH, srcBody);
stack(2, "Syniti ADM / SAP BODS", "Staging and data quality", listH(5), (yy) => list(yy, s2, C.ground, C.accent));
stack(3, "Load layer", "Into the target", listH(5), (yy) => list(yy, s3, C.aiTint, C.aiInk));
stack(4, "SAP S/4HANA", "Target system", tgtH, tgtBody);
parts.push(
  shadow(rr(X, y, W, 168, 16, C.accent1, `stroke="${C.accent}" stroke-width="4"`), "sh2"),
  text(X + 24, y + 46, "Reconcile", C.accent7, 32, 800),
  text(X + 24, y + 88, "Record counts and values are compared", C.ink, 24, 700),
  text(X + 24, y + 118, "between source, staging and target.", C.ink, 24, 700),
  text(X + 24, y + 148, "Mock loads repeat until they match.", C.ink, 24, 700),
);
y += 168 + 16;
parts.push(
  shadow(rr(X, y, W, 176, 14, C.navy), "sh2"),
  text(X + 24, y + 46, "Business data owners", C.accent3, 30, 800),
  text(X + 24, y + 90, "agree the rules, correct the errors", C.onNavy, 24, 700),
  text(X + 24, y + 122, "and sign off each mock load", C.onNavy, 24, 700),
  text(X + 24, y + 154, "and the cutover.", C.onNavy, 24, 700),
);
y += 176 + 20;
parts.push(rect(1, 1, 638, y - 2, "none", `stroke="${C.strong}" stroke-width="2"`));
writeFileSync("public/images/sap/data-migration-architecture-mobile.svg", svg(640, y, grad([[0, "#ffffff"], [1, "#ffffff"]], "v"), g(...parts)));
console.log("Wrote the desktop and phone diagrams. Phone viewBox height:", y);
