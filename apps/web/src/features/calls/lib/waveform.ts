/** A small seeded random generator, so the same call always draws the same bars. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

const hashOf = (text: string): number =>
  [...text].reduce(
    (hash, character) => Math.imul(hash ^ character.charCodeAt(0), 16777619),
    2166136261,
  );

/** Bar heights between 0.15 and 1, generated from the call id; there is no real audio data. */
export function waveformBars(callId: string, count: number): number[] {
  const random = seededRandom(hashOf(callId));
  return Array.from({ length: count }, (_unused, index) => {
    const swell = 0.55 + 0.45 * Math.sin((index / count) * Math.PI);
    return Math.max(0.15, Math.min(1, swell * (0.3 + 0.7 * random())));
  });
}
