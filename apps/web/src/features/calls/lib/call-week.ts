import type { CallSummary } from "@haalchaal/contracts";

export interface CallDay {
  /** India calendar date, e.g. "2026-11-29". */
  date: string;
  /** "Today", "Yesterday" or "Fri 27 Nov". */
  label: string;
  outcome: "answered" | "missed" | "calling" | "none";
  /** When the answered call started, for "Answered 8:05 am". */
  answeredAt: string | null;
}

const indiaDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });
const shortDay = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "Asia/Kolkata",
});
const MS_PER_DAY = 86_400_000;

function outcomeOf(calls: CallSummary[]): CallDay["outcome"] {
  if (calls.some((call) => call.status === "completed")) return "answered";
  if (calls.some((call) => ["queued", "ringing", "in_progress"].includes(call.status))) {
    return "calling";
  }
  if (calls.some((call) => call.status === "no_answer" || call.status === "dropped")) {
    return "missed";
  }
  return "none";
}

/** The seven days ending today in India, oldest first, with what happened to the call each day. */
export function weekOfCalls(calls: CallSummary[], now: Date): CallDay[] {
  return Array.from({ length: 7 }, (_unused, index) => {
    const instant = new Date(now.getTime() - (6 - index) * MS_PER_DAY);
    const date = indiaDate.format(instant);
    const ofDay = calls.filter((call) => indiaDate.format(new Date(call.startedAt)) === date);
    const answered = ofDay
      .filter((call) => call.status === "completed")
      .sort((a, b) => a.startedAt.localeCompare(b.startedAt))[0];
    return {
      date,
      label: index === 6 ? "Today" : index === 5 ? "Yesterday" : shortDay.format(instant),
      outcome: outcomeOf(ofDay),
      answeredAt: answered?.startedAt ?? null,
    };
  });
}
