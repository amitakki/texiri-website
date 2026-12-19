// Shambhavi 108 learners placeholder photo. (The AI Services pilots illustration, the first-AI-use-case article cover,
// and the community and member-project illustrations were removed with those pages, Nov–Dec 2026.)
import { C, SKIN, HAIR, circ, g, grad, laptopBack, person, rect, rr, shadow, sticky, svg, text, tick } from "./illustration-kit.mjs";

const out = {};

// ── Shambhavi 108: learners restarting their careers ──────────────────────────────────────────────
{
  out["learners"] = svg(1600, 1000, grad([[0, C.accent1], [1, "#fde3c4"]], "v"), g(
    circ(1420, 180, 180, "rgba(252,154,58,0.18)"),
    rect(0, 720, 1600, 280, grad([[0, "#e7d4b5"], [1, "#d6bf9a"]], "v")),
    // board
    shadow(rr(130, 90, 760, 440, 12, C.navy)),
    text(170, 150, "Hands-on practice session", C.onNavy, 32, 800), rr(640, 116, 200, 40, 20, C.accent), text(740, 144, "Mentor-led", C.navy, 20, 800, 'text-anchor="middle"'),
    rr(170, 184, 360, 300, 10, C.navy8),
    ...[[0, "function greet(name) {"], [1, "return `Hi ${name}`;"], [0, "}"], [0, "greet(\"Asha\");"]].map(([ind, t], i) => text(194 + ind * 24, 232 + i * 44, t, i === 2 ? C.accent3 : C.onNavy, 21, 600, 'font-family="Consolas, monospace"')),
    rr(560, 184, 290, 300, 10, C.white), text(584, 230, "Output", C.soft, 17, 800, 'letter-spacing="2"'), text(584, 290, "Hi Asha", C.navy, 38, 800),
    ...[0, 1, 2].map((i) => tick(600, 350 + i * 44, 13, C.green) + rr(626, 342 + i * 44, 180 - i * 30, 14, 7, C.line)),
    // wall notes
    sticky(960, 140, 1, C.accent3, -5), sticky(1050, 160, 1, C.ai, 6), sticky(1000, 250, 1, C.com, 3),
    // learners
    ...[[360, 0, C.navy7, SKIN[0], "long"], [820, 1, C.accent6, SKIN[3], "bun"], [1260, 2, C.aiInk, SKIN[2], "short"]].map(([x, i, shirt, skin, style]) => person(x, 560, 1.3, { shirt, skin, hair: HAIR[i], style, lanyard: true, len: 155 })),
    rr(70, 800, 1460, 44, 8, "#f5ecdc", 'filter="url(#sh2)"'), rect(70, 840, 1460, 160, "rgba(0,0,0,0.12)"),
    ...[360, 820, 1260].map((x, i) => laptopBack(x, 808, 1.2, i === 1 ? C.navy8 : C.navy7, i === 1 ? C.ai : C.accent)),
    // mentor tag
  ));
}

export default out;
