// Illustrations on the AI for SAP page (app/ai/page.tsx). Anything that looks like a record is sample data, and the
// drawing says so. Text is large so it stays readable when the drawing shrinks to a phone's width.
// Run: node scripts/illustrations-ai-page.mjs
import { writeFileSync } from "node:fs";
import { C, arrow, circ, g, grad, path, person, rect, rr, shadow, svg, text, tick, warn } from "./illustration-kit.mjs";

const mid = 'text-anchor="middle"';
const end = 'text-anchor="end"';
const spark = (x, y, r) =>
  shadow(circ(x, y, r, C.navy8), "sh2") + circ(x, y, r, "none", `stroke="${C.ai}" stroke-width="7"`) +
  path(`M${x},${y - r * 0.55} L${x + r * 0.16},${y - r * 0.16} L${x + r * 0.55},${y} L${x + r * 0.16},${y + r * 0.16} L${x},${y + r * 0.55} L${x - r * 0.16},${y + r * 0.16} L${x - r * 0.55},${y} L${x - r * 0.16},${y - r * 0.16} Z`, C.ai);
const bars = (x, y, widths, fill = C.strong) => widths.map((w, i) => rr(x, y + i * 40, w, 16, 8, fill)).join("");
const sample = (x, y, fill = C.onNavyMuted) => text(x, y, "Sample data", fill, 40, 700, end);
const navyBg = () => grad([[0, C.navy], [1, C.navy7]], "d");
const out = {};

// ── Home tile: a mapped record checked before the mock load ──
const field = (y, name, value, ok) => text(100, y, name, C.muted, 40, 700) + text(100, y + 52, value, ok ? C.ink : "#9a4f00", 46, 800) + (ok ? tick(420, y + 14, 26, C.green) : warn(420, y + 14, 26));
out["ai-use-migration-check"] = svg(1200, 675, navyBg(), g(
  shadow(rr(60, 70, 420, 480, 16, C.white)),
  field(140, "Company code", "1000", true), rect(80, 236, 380, 2, C.line),
  field(290, "Cost centre", "CC-210", true), rect(80, 378, 380, 142, C.accent1), rect(80, 378, 10, 142, C.accent),
  field(432, "Tax code", "Missing", false),
  arrow(496, 310, 556, C.ai), spark(640, 310, 74), arrow(724, 310, 784, C.ai),
  shadow(rr(800, 170, 340, 280, 16, C.white)),
  text(840, 240, "Mock load", C.ink, 46, 800), bars(840, 280, [250, 210]),
  text(840, 410, "1 to fix first", "#9a4f00", 42, 800),
  text(60, 620, "Checked before loading", C.ai, 44, 800), sample(1140, 620),
));

// ── Use case: lease document checked against RE-FX ──
out["ai-use-lease-sync"] = svg(1200, 675, navyBg(), g(
  shadow(rr(60, 90, 380, 440, 16, C.white)),
  text(100, 160, "Lease", C.ink, 48, 800),
  bars(100, 200, [300, 260, 280]),
  rect(80, 340, 340, 140, C.accent1), rect(80, 340, 10, 140, C.accent),
  text(112, 394, "Ends", C.muted, 42, 700), text(112, 452, "31.03.2031", C.ink, 48, 800),
  arrow(456, 310, 516, C.ai), spark(600, 310, 74), arrow(684, 310, 744, C.ai),
  shadow(rr(760, 90, 380, 440, 16, C.white)),
  text(800, 160, "RE-FX", C.ink, 48, 800),
  bars(800, 200, [300, 260, 280]),
  rect(780, 340, 340, 140, C.accent1),
  text(812, 394, "Ends", C.muted, 42, 700), text(812, 452, "31.03.2030", C.ink, 48, 800),
  warn(1082, 376, 26),
  text(60, 620, "Mismatch flagged", C.ai, 46, 800),
  sample(1140, 620),
));

// ── Use case: support assistant answering from process docs and past tickets ──
out["ai-use-support"] = svg(1200, 675, navyBg(), g(
  shadow(rr(420, 50, 720, 120, 24, C.white)),
  text(464, 126, "How do I renew this lease?", C.ink, 44, 700),
  spark(130, 310, 70),
  shadow(rr(230, 220, 760, 200, 24, C.ai)),
  text(274, 300, "Here are the steps,", C.navy, 44, 800),
  text(274, 362, "from your own guide.", C.navy, 44, 800),
  path("M610,420 V470 M380,500 V470 H840 V500", "none", `stroke="${C.ai}" stroke-width="5"`),
  ...[["Process docs", 180], ["Past tickets", 640]].map(([t, x]) =>
    shadow(rr(x, 500, 400, 100, 16, C.navy), "sh2") + rr(x, 500, 400, 100, 16, "none", `stroke="${C.ai}" stroke-width="4"`) + text(x + 200, 565, t, C.onNavy, 44, 800, mid)),
  sample(1140, 645),
));

// ── Governance: everything inside your environment, and a person approves each posting ──
out["ai-governance"] = svg(1200, 600, C.ground, g(
  rr(20, 20, 1160, 560, 24, C.aiTint, `stroke="${C.aiInk}" stroke-width="5" stroke-dasharray="22 16"`),
  text(600, 100, "Your environment", C.aiInk, 48, 800, mid),
  spark(210, 260, 90), text(210, 410, "AI proposes", C.ink, 42, 800, mid),
  arrow(325, 260, 480, C.aiInk, 9, 24),
  shadow(circ(600, 260, 100, C.white)),
  `<clipPath id="who"><circle cx="600" cy="260" r="100"/></clipPath><g clip-path="url(#who)">${person(600, 236, 1.35, { shirt: C.navy7, glasses: true })}</g>`,
  tick(678, 330, 34, C.green),
  text(600, 410, "A person approves", C.ink, 42, 800, mid),
  arrow(720, 260, 850, C.aiInk, 9, 24),
  shadow(rr(865, 205, 290, 110, 14, C.navy)), text(1010, 274, "Posted to SAP", C.onNavy, 38, 800, mid),
  shadow(rr(330, 458, 540, 90, 14, C.white)), text(600, 517, "Every answer logged", C.ink, 40, 800, mid),
));

for (const [name, body] of Object.entries(out)) writeFileSync(`public/images/illustrations/${name}.svg`, body);
console.log(`Wrote ${Object.keys(out).length} illustrations to public/images/illustrations/`);
