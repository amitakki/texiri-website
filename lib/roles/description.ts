/**
 * The longer role description is plain text: a blank line starts a new paragraph, and lines starting with "-" (or
 * "*" / "•") are bullet points. Returns blocks that pages render as React elements, so no HTML is ever injected.
 */
export type DescriptionBlock = { kind: "p"; text: string } | { kind: "ul"; items: string[] };

const BULLET = /^\s*[-*•]\s+/;

export function parseDescription(text: string): DescriptionBlock[] {
  const blocks: DescriptionBlock[] = [];
  for (const chunk of text.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    const lines = chunk.split("\n").map((l) => l.trimEnd()).filter((l) => l.trim() !== "");
    let para: string[] = [];
    let list: string[] = [];
    const flushPara = () => { if (para.length) blocks.push({ kind: "p", text: para.join(" ") }); para = []; };
    const flushList = () => { if (list.length) blocks.push({ kind: "ul", items: list }); list = []; };
    for (const line of lines) {
      if (BULLET.test(line)) {
        flushPara();
        list.push(line.replace(BULLET, "").trim());
      } else if (list.length && /^\s{2,}/.test(line)) {
        // An indented line continues the bullet above it.
        list[list.length - 1] += ` ${line.trim()}`;
      } else {
        flushList();
        para.push(line.trim());
      }
    }
    flushPara();
    flushList();
  }
  return blocks;
}

/** The description as plain text with bullets kept, for JobPosting structured data and emails. */
export const descriptionText = (blocks: DescriptionBlock[]) =>
  blocks.map((b) => (b.kind === "p" ? b.text : b.items.map((i) => `• ${i}`).join("\n"))).join("\n\n");
