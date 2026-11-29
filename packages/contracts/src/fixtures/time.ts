const IST_OFFSET_MINUTES = 330;
const MS_PER_DAY = 86_400_000;

/** Calendar date in India for an instant, e.g. "2026-11-29". */
export function istDate(instant: Date, dayOffset = 0): string {
  const shifted = new Date(
    instant.getTime() + IST_OFFSET_MINUTES * 60_000 + dayOffset * MS_PER_DAY,
  );
  return shifted.toISOString().slice(0, 10);
}

/** ISO date-time in India for a calendar date and clock time. */
export function istDateTime(date: string, clock: string): string {
  return `${date}T${clock}:00+05:30`;
}

/** 24-hour clock time in India for an instant, e.g. "08:05". */
export function istClock(instant: Date): string {
  return new Date(instant.getTime() + IST_OFFSET_MINUTES * 60_000).toISOString().slice(11, 16);
}

/** An ISO date-time `seconds` later, written in India time like the rest of the seed data. */
export function istDateTimeAfter(iso: string, seconds: number): string {
  const shifted = new Date(new Date(iso).getTime() + (seconds + IST_OFFSET_MINUTES * 60) * 1000);
  return `${shifted.toISOString().slice(0, 19)}+05:30`;
}

/** Small deterministic random generator so seed data never changes between runs. */
export function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}
