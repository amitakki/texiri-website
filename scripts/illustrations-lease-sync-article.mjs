// Cover illustration for the article "Does RE-FX match your signed leases?" (app/insights/re-fx-lease-sync-ai/).
// The values drawn here are sample data, and the image says so.
import { C, arrow, circ, g, grad, line, path, rect, rr, shadow, svg, text, tick, warn, windowChrome } from "./illustration-kit.mjs";

const out = {};
const mid = 'text-anchor="middle"';
const end = 'text-anchor="end"';
const curve = (x1, y1, x2, y2, color) =>
  path(`M${x1},${y1} C${x1 + 70},${y1} ${x2 - 70},${y2} ${x2},${y2}`, "none", `stroke="${color}" stroke-width="4" stroke-dasharray="3 10" stroke-linecap="round"`) + circ(x2, y2, 7, color);

// ── Cover: a lease, its amendment and side letter read against one RE-FX contract ─────────────────
{
  // The document stack: base lease, then an amendment and a side letter fanned behind it.
  const docs = [["SIDE LETTER", 120, 150, -6], ["AMENDMENT 2", 100, 130, -3]];
  const clauses = [["1.1", "Landlord", false], ["3.1", "Term to 31.03.2031", true], ["6.2", "Rent +3% a year", false], ["SL 2", "Notice 6 months", true]];
  const rows = [
    ["Lease end date", "31.03.2030", false],
    ["Rent indexation", "3% a year", true],
    ["Notice period", "3 months", false],
    ["Landlord role", "Main landlord", true],
  ];
  const rowY = (i) => 300 + i * 104;
  out["article-lease-sync"] = svg(1600, 900, grad([[0, C.ground], [1, C.aiTint]], "d"), g(
    circ(1420, 140, 180, "rgba(43,181,232,0.12)"),
    // documents
    ...docs.map(([t, x, y, rot]) => `<g transform="rotate(${rot} ${x + 230} ${y + 330})">${shadow(rr(x, y, 460, 640, 12, C.white), "sh2")}${text(x + 30, y + 48, t, C.soft, 18, 800, 'letter-spacing="2"')}</g>`),
    shadow(rr(80, 120, 480, 680, 12, C.white)),
    rect(80, 120, 480, 84, C.navy),
    text(112, 174, "LEASE AGREEMENT", C.onNavy, 28, 800, 'letter-spacing="2"'),
    ...clauses.map(([n, t, flag], i) => {
      const y = 250 + i * 130;
      return g(
        flag ? rect(96, y - 16, 448, 104, C.accent1) : "",
        flag ? rect(96, y - 16, 8, 104, C.accent) : "",
        text(124, y + 18, `CLAUSE ${n}`, C.soft, 16, 800, 'letter-spacing="2"'),
        text(124, y + 54, t, C.ink, 25, 800),
        flag ? curve(544, y + 36, 1000, rowY(i === 1 ? 0 : 2) + 46, C.accent6) : "");
    }),
    // the AI reader between the documents and SAP
    shadow(circ(780, 450, 74, C.navy)),
    circ(780, 450, 74, "none", `stroke="${C.ai}" stroke-width="6"`),
    path("M780,410 L792,438 L820,450 L792,462 L780,490 L768,462 L740,450 L768,438 Z", C.ai),
    text(780, 566, "AI reads and compares", C.ink, 20, 800, mid),
    // RE-FX contract
    windowChrome(960, 150, 580, 560, "RE-FX contract 4711"),
    text(992, 254, "SAP RE-FX", C.soft, 18, 800, 'letter-spacing="2"'),
    ...rows.map(([k, v, ok], i) => {
      const y = rowY(i);
      return g(
        ok ? "" : rect(976, y, 548, 92, C.accent1),
        text(1000, y + 40, k, C.muted, 19, 700),
        text(1000, y + 74, v, C.ink, 25, 800),
        ok ? tick(1480, y + 46, 18, C.green) : warn(1480, y + 46, 18),
        line(976, y + 92, 1524, y + 92, C.line, 2));
    }),
    // result
    shadow(rr(960, 740, 580, 86, 12, C.navy)),
    text(992, 794, "2 mismatches · clause cited", C.onNavy, 24, 800),
    arrow(1350, 783, 1400, C.ai, 6, 14),
    text(1508, 794, "Review", C.ai, 24, 800, end),
    text(80, 860, "Sample data", C.soft, 20, 700),
  ));
}

export default out;
