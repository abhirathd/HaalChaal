export type TilePattern = "lines" | "dots" | "waves" | "checks";
export type TileTint = "neel" | "tulsi" | "haldi" | "sindoor";

const patterns: TilePattern[] = ["lines", "dots", "waves", "checks"];
// Tulsi, haldi and sindoor carry meaning (fine, look, urgent), so story art stays neel.
const tints: TileTint[] = ["neel"];

/** A stable non-negative hash (FNV-1a) so the same topic always looks the same. */
export function hashTopic(topic: string): number {
  let hash = 2166136261;
  for (const char of topic.trim().toLowerCase()) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Picks the block-print motif and tint for a topic. */
export function pickTileLook(topic: string): { pattern: TilePattern; tint: TileTint } {
  const hash = hashTopic(topic);
  return {
    pattern: patterns[hash % patterns.length] ?? "lines",
    tint: tints[Math.floor(hash / patterns.length) % tints.length] ?? "neel",
  };
}

/** The first ~90 characters of a story, cut at a word boundary. */
export function previewText(text: string, limit = 90): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > limit / 2 ? cut.slice(0, lastSpace) : cut).trimEnd()}...`;
}
