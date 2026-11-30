import { istDate, istDateTime, istClock } from "@haalchaal/contracts/fixtures";

const minutesOfDay = (clock: string): number => {
  const [hours = "0", minutes = "0"] = clock.split(":");
  return Number(hours) * 60 + Number(minutes);
};

/** The next scheduled call after `now`, in India time; null when no call times are set. */
export function nextCallAt(callTimes: readonly string[], now: Date): string | null {
  const sorted = [...callTimes].sort();
  const first = sorted[0];
  if (first === undefined) return null;

  const today = istDate(now);
  const later = sorted.find((clock) => clock > istClock(now));
  return later ? istDateTime(today, later) : istDateTime(istDate(now, 1), first);
}

export interface DueSlot {
  /** Identifies this slot on this day, e.g. "2026-11-30T08:00". */
  key: string;
  minutesLate: number;
}

/** Today's call times that have already arrived and have not been dialled yet. */
export function dueSlots(
  callTimes: readonly string[],
  now: Date,
  firedSlots: readonly string[],
): DueSlot[] {
  const today = istDate(now);
  const nowMinutes = minutesOfDay(istClock(now));

  return [...callTimes]
    .sort()
    .filter((clock) => minutesOfDay(clock) <= nowMinutes)
    .map((clock) => ({
      key: `${today}T${clock}`,
      minutesLate: nowMinutes - minutesOfDay(clock),
    }))
    .filter((slot) => !firedSlots.includes(slot.key));
}
