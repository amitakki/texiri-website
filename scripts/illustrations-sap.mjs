// SAP-side illustrations: office and team placeholder photos, article covers. (The consulting-team, 2Klicks UI and
// portrait stand-ins were removed in Dec 2026: no page used them.)
import { C, SKIN, HAIR, circ, g, grad, line, path, person, plant, poly, radial, rect, rr, shadow, svg, text } from "./illustration-kit.mjs";

const out = {};
// ── Vijayapura office ─────────────────────────────────────────────────────────────────────────────
{
  const win = (x, y, w, h, lit) => rect(x, y, w, h, lit ? grad([[0, C.accent3], [1, C.accent2]], "v") : grad([[0, "#7b94b8"], [1, "#46628c"]], "d")) + (lit ? "" : poly([[x, y + h], [x + w * 0.55, y], [x + w * 0.8, y], [x + w * 0.25, y + h]], "rgba(255,255,255,0.14)"));
  out["office"] = svg(1200, 900, grad([[0, "#bfe3f5"], [0.65, "#f4f9fc"], [1, C.ground]], "v"), g(
    circ(1030, 150, 70, "rgba(255,255,255,0.5)"), circ(1030, 150, 44, C.accent3),
    path("M60,250 q40,-34 90,-10 q40,-30 90,6 q40,-22 70,10 H60 Z", "rgba(255,255,255,0.9)"), path("M820,330 q36,-30 80,-8 q46,-28 96,8 H820 Z", "rgba(255,255,255,0.85)"),
    // side block
    rect(880, 380, 260, 380, grad([[0, "#33466a"], [1, "#243553"]], "v")), rect(880, 380, 260, 14, C.accent4),
    ...Array.from({ length: 3 }, (_, r) => Array.from({ length: 3 }, (_, c) => win(906 + c * 78, 420 + r * 100, 58, 70, (r + c) % 4 === 0)).join("")),
    // main block
    shadow(rect(230, 190, 690, 580, grad([[0, "#1f3050"], [1, C.navy]], "v"))),
    rect(230, 190, 690, 20, C.accent), rect(230, 210, 690, 8, "rgba(0,0,0,0.25)"),
    ...Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, c) => (r === 3 && (c === 3 || c === 4)) ? "" : win(268 + c * 107, 246 + r * 104, 78, 74, (r * 6 + c) % 7 === 2 || (r * 6 + c) % 11 === 4)).join("")),
    // sign
    rr(268, 640, 270, 56, 4, C.accent), text(403, 680, "TEXIRI", C.navy, 36, 800, 'text-anchor="middle" letter-spacing="8"'),
    // entrance
    rect(590, 600, 200, 170, "#cfe0ef"), rect(590, 600, 200, 8, C.accent), line(690, 608, 690, 770, C.navy, 5), line(640, 608, 640, 770, C.navy, 3), line(740, 608, 740, 770, C.navy, 3),
    path("M570,600 h240 l-14,-26 h-212 Z", C.navy8),
    // ground
    rect(0, 770, 1200, 130, grad([[0, "#d9d6cf"], [1, "#c4c0b7"]], "v")),
    rect(0, 770, 1200, 12, "#e8e5de"),
    ...Array.from({ length: 8 }, (_, i) => rect(i * 160 + 20, 850, 90, 8, "rgba(255,255,255,0.7)")),
    // trees and lamp
    ...[[140, 650], [1080, 690]].map(([x, y]) => rect(x - 8, y, 16, 120, "#6b5844") + circ(x, y - 20, 86, "#4f8a63") + circ(x - 40, y + 10, 56, "#5fa077") + circ(x + 46, y + 4, 58, "#3f7a56")),
    line(840, 560, 840, 770, C.navy7, 8), path("M840,560 q0,-24 28,-24", "none", `stroke="${C.navy7}" stroke-width="8"`), circ(870, 536, 12, C.accent3),
  ));
}

// ── Team group photo ──────────────────────────────────────────────────────────────────────────────
{
  const back = [[170, 0], [360, 1], [550, 2], [740, 3], [930, 4], [1090, 5]];
  const front = [[60, 5], [260, 0], [460, 1], [660, 2], [860, 3], [1060, 4], [1190, 2]];
  const shirts = [C.navy7, C.navy, C.aiInk, C.navy8, C.muted, C.accent6];
  const styles = ["short", "long", "curly", "short", "bun", "long"];
  out["team-photo"] = svg(1200, 900, grad([[0, "#efece6"], [1, "#e0dcd3"]], "v"), g(
    // wall + wordmark
    rect(0, 0, 1200, 640, grad([[0, "#f3f1ec"], [1, "#e6e2d9"]], "v")), rect(0, 560, 1200, 12, C.accent),
    text(600, 200, "TEXIRI", "rgba(15,26,46,0.07)", 200, 800, 'text-anchor="middle" letter-spacing="36"'),
    plant(70, 600, 1.1), plant(1130, 600, 1.1, C.navy7),
    rect(0, 572, 1200, 328, grad([[0, "#cfcabf"], [1, "#bdb7aa"]], "v")),
    // back row
    ...back.map(([x, i]) => person(x, 360 - (i % 2) * 20, 1.12, { shirt: shirts[(i + 2) % 6], skin: SKIN[(i + 1) % 6], hair: HAIR[i % 5], style: styles[(i + 3) % 6], lanyard: i % 2 === 0, glasses: i === 2, len: 330 })),
    // front row
    ...front.map(([x, i]) => person(x, 540, 1.28, { shirt: shirts[i % 6], skin: SKIN[(i + 3) % 6], hair: HAIR[(i + 2) % 5], style: styles[i % 6], lanyard: i % 2 === 1, glasses: i === 3, len: 260 })),
  ));
}

// ── Article: ECC mainstream maintenance ends in 2027 ──────────────────────────────────────────────
{
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const off = 3; // 1 Dec 2027 is a Wednesday
  const cx = 1130, cy = 440, R = 270;
  const tickM = Array.from({ length: 60 }, (_, i) => { const a = (i * 6 - 90) * Math.PI / 180, big = i % 5 === 0; return line(cx + Math.cos(a) * (R - 22), cy + Math.sin(a) * (R - 22), cx + Math.cos(a) * (R - (big ? 48 : 34)), cy + Math.sin(a) * (R - (big ? 48 : 34)), big ? C.navy : C.soft, big ? 6 : 3, 'stroke-linecap="round"'); }).join("");
  const sector = (() => { const a0 = -90 * Math.PI / 180, a1 = (-90 + 355) * Math.PI / 180; const r = R - 20; return path(`M${cx},${cy} L${cx + Math.cos(a0 + (300 * Math.PI) / 180) * r},${cy + Math.sin(a0 + (300 * Math.PI) / 180) * r} A${r},${r} 0 0 1 ${cx + Math.cos(a1) * r},${cy + Math.sin(a1) * r} Z`, "rgba(252,154,58,0.35)"); })();
  out["article-ecc-2027"] = svg(1600, 900, grad([[0, C.ground], [1, "#f3e4d0"]], "d"), g(
    // calendar, drawn at 600×700 and scaled up to fill the left of the frame
    '<g transform="translate(-129,-69) scale(1.18)">',
    shadow(rr(150, 110, 600, 680, 18, C.white)),
    `<path d="M150,128 a18,18 0 0 1 18,-18 h564 a18,18 0 0 1 18,18 V230 H150 Z" fill="${C.navy}"/>`,
    ...[230, 450, 670].map((x) => rr(x - 8, 90, 16, 46, 8, C.strong) + rr(x - 4, 94, 8, 38, 4, C.soft)),
    text(450, 200, "DECEMBER 2027", C.onNavy, 44, 800, 'text-anchor="middle" letter-spacing="3"'),
    ...["S", "M", "T", "W", "T", "F", "S"].map((d, i) => text(210 + i * 80 + 24, 272, d, C.soft, 22, 800, 'text-anchor="middle"')),
    ...days.map((d) => { const i = d - 1 + off, c = i % 7, r = Math.floor(i / 7), x = 210 + c * 80 + 24, y = 340 + r * 84; return d === 31 ? circ(x, y - 9, 34, C.accent) + text(x, y, "31", C.navy, 30, 800, 'text-anchor="middle"') : text(x, y, String(d), c === 0 || c === 6 ? C.soft : C.ink, 28, 700, 'text-anchor="middle"'); }),
    rr(190, 716, 520, 54, 27, C.accent1, `stroke="${C.accent}" stroke-width="3"`), text(450, 752, "ECC mainstream maintenance ends", C.accent7, 24, 800, 'text-anchor="middle"'),
    "</g>",
    // clock, scaled up around its centre and moved right
    `<g transform="translate(1179,450) scale(1.27) translate(${-cx},${-cy})">`,
    shadow(circ(cx, cy, R + 24, C.navy)), circ(cx, cy, R, radial([[0, C.white], [1, C.surface]])),
    sector, tickM,
    ...[["12", 0, -1], ["3", 1, 0], ["6", 0, 1], ["9", -1, 0]].map(([t, dx, dy]) => text(cx + dx * (R - 84), cy + dy * (R - 84) + 17, t, C.navy, 52, 800, 'text-anchor="middle"')),
    line(cx, cy, cx + Math.cos((-92 + 330) * Math.PI / 180 + Math.PI) * 0, cy, C.navy, 0),
    line(cx, cy, cx - 70, cy - 120, C.navy, 16, 'stroke-linecap="round"'), line(cx, cy, cx + 16, cy - 146, C.accent, 10, 'stroke-linecap="round"'),
    circ(cx, cy, 20, C.navy), circ(cx, cy, 8, C.accent),
    "</g>",
    // ECC → S/4HANA chip, sitting on the bottom of the clock rim
    rr(969, 785, 420, 76, 38, C.navy, `stroke="${C.ground}" stroke-width="4"`), text(1193, 836, "ECC  →  S/4HANA", C.onNavy, 34, 800, 'text-anchor="middle"'), circ(1011, 823, 13, C.accent),
  ));
}

// ── Article: RE-FX, lease data after go-live ──────────────────────────────────────────────────────
{
  const bld = [[110, 330, 190, 400], [320, 200, 210, 530], [550, 390, 170, 340], [740, 260, 200, 470]];
  out["article-refx"] = svg(1600, 900, grad([[0, "#fde7c8"], [1, C.accent1]], "v"), g(
    circ(1250, 160, 120, "rgba(252,154,58,0.18)"), circ(1250, 160, 70, C.accent3),
    rect(0, 730, 1600, 170, grad([[0, C.accent2], [1, C.accent3]], "v")),
    ...bld.map(([x, y, w, h], i) => g(
      shadow(rect(x, y, w, h, grad([[0, i % 2 ? C.navy7 : C.navy8], [1, C.navy]], "v"))),
      rect(x, y, w, 12, C.accent),
      ...Array.from({ length: Math.floor((h - 60) / 78) }, (_, r) => [0, 1, 2].map((c) => rect(x + 24 + c * ((w - 48) / 3), y + 40 + r * 78, (w - 48) / 3 - 14, 52, (r * 3 + c + i) % 5 === 1 ? C.accent3 : "rgba(255,255,255,0.12)")).join("")))),
    // data tags tied to the buildings
    ...[["Lease term", 315, 450, 960, 330], ["Rent schedule", 500, 590, 960, 450], ["Options", 735, 530, 960, 570]].map(([, x, y, tx, ty]) => g(
      path(`M${x},${y} C${x + 100},${y} ${tx - 100},${ty} ${tx},${ty}`, "none", `stroke="${C.accent6}" stroke-width="4" stroke-dasharray="3 10" stroke-linecap="round"`),
      circ(x, y, 9, C.accent6))),
    // lease document
    `<g transform="rotate(-4 1210 450)">${shadow(rr(960, 140, 500, 640, 14, C.white))}${rect(960, 140, 500, 96, C.navy)}${text(996, 202, "LEASE AGREEMENT", C.onNavy, 34, 800, 'letter-spacing="2"')}
    ${[["Term", "5 years"], ["Rent", "Monthly"], ["Escalation", "Annual"], ["Options", "Renewal"]].map(([k, v], i) => text(996, 300 + i * 78, k.toUpperCase(), C.soft, 17, 800, 'letter-spacing="2"') + text(996, 336 + i * 78, v, C.ink, 30, 700) + rect(996, 352 + i * 78, 420, 2, C.line)).join("")}
    ${path("M1000,700 q30,-50 60,-8 t60,-6 t60,10 t60,-22", "none", `stroke="${C.navy}" stroke-width="5" stroke-linecap="round"`)}${circ(1370, 690, 48, C.accent)}${`<polyline points="1348,690 1364,708 1396,668" fill="none" stroke="${C.navy}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`}</g>`,
  ));
}

export default out;
