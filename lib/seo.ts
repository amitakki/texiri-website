import { formatLocations, type Role } from "./roles/schema";

/** Search results cut longer titles and descriptions. The title limit leaves room for the " | Texiri" suffix. */
export const TITLE_MAX = 60 - " | Texiri".length;
export const DESCRIPTION_MIN = 50;
export const DESCRIPTION_MAX = 160;

/** Shortens text to `max` characters at a word boundary, ending in "…". */
export function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const space = text.lastIndexOf(" ", max - 1);
  return `${text.slice(0, space > 0 ? space : max - 1).replace(/[\s,;:.–-]+$/, "")}…`;
}

/** The first free variant of a title: "Title", then "Title (2)", "Title (3)"… */
function firstFree(title: string, used: Set<string>): string {
  if (!used.has(title)) return title;
  for (let n = 2; ; n++) {
    const suffix = ` (${n})`;
    const candidate = clip(title, TITLE_MAX - suffix.length) + suffix;
    if (!used.has(candidate)) return candidate;
  }
}

/**
 * Titles and descriptions for the job pages, by slug. Roles are typed in on /admin/, so any length and any repeat is
 * possible: "Title, Location" when it fits, shortened otherwise, and never the same for two roles.
 */
export function roleMetadata(roles: readonly Role[]): Map<string, { title: string; description: string }> {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const result = new Map<string, { title: string; description: string }>();
  for (const role of roles) {
    const place = `, ${formatLocations(role.locations)}`;
    const full = role.title + place;
    // A long title keeps its location only when it is needed to tell two roles apart.
    const short = clip(role.title, TITLE_MAX);
    const title = firstFree(full.length <= TITLE_MAX ? full : titles.has(short) ? clip(role.title, TITLE_MAX - place.length) + place : short, titles);
    titles.add(title);

    let description = clip(role.summary, DESCRIPTION_MAX);
    if (description.length < DESCRIPTION_MIN || descriptions.has(description)) {
      const tail = ` ${title}. Apply to Texiri Solutions.`;
      description = clip(role.summary, DESCRIPTION_MAX - tail.length) + tail;
    }
    descriptions.add(description);
    result.set(role.slug, { title, description });
  }
  return result;
}
