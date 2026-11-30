import type { CallSummary, Meal, MedicineDose, TodaySnapshot } from "@haalchaal/contracts";
import { formatClock, formatDuration, formatTime } from "@/lib/format";

export type HerDayTone = "fine" | "attention" | "urgent" | "neutral";

/** One line of "Her day", in the order the reader should see it. */
export interface HerDayEntry {
  id: string;
  kind: "doses" | "call" | "meal" | "symptom" | "next-call";
  /** "8:00 am", or a word such as "Breakfast" when there is no clock time. */
  time: string;
  /** Short enough to stay on one line. */
  title: string;
  chip: string;
  tone: HerDayTone;
  isDone: boolean;
  description?: string;
  /** Set on the call entry, which links to its transcript. */
  callId?: string;
}

interface Sortable extends HerDayEntry {
  sortKey: string;
}

/** Meals carry no clock time; these place them sensibly between the timed entries. */
const MEAL_SLOT: Record<Meal["meal"], { key: string; word: string }> = {
  breakfast: { key: "09:00", word: "Breakfast" },
  lunch: { key: "13:00", word: "Lunch" },
  snack: { key: "16:00", word: "Snack" },
  dinner: { key: "20:30", word: "Dinner" },
};
const SYMPTOM_SLOT = "17:00";

const indiaClock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Kolkata",
});
const clockOf = (iso: string) => indiaClock.format(new Date(iso));
// en-CA formats as YYYY-MM-DD, the same shape as the snapshot's date.
const indiaDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });

function doseChip(doses: MedicineDose[]): Pick<HerDayEntry, "chip" | "tone"> {
  const unverified = doses.some((dose) => dose.unverified) ? " (unverified)" : "";
  if (doses.some((dose) => dose.status === "not_taken")) {
    return { chip: `Missed${unverified}`, tone: "urgent" };
  }
  if (doses.some((dose) => dose.status === "unclear")) {
    return { chip: `Not clear${unverified}`, tone: "attention" };
  }
  return { chip: `Taken${unverified}`, tone: "fine" };
}

function doseEntries(medicines: MedicineDose[]): Sortable[] {
  const groups = new Map<string, MedicineDose[]>();
  for (const dose of medicines) {
    const key = `${dose.dueAt}-${dose.status === "pending" ? "due" : "done"}`;
    groups.set(key, [...(groups.get(key) ?? []), dose]);
  }
  return [...groups.entries()].map(([key, doses]) => {
    const [first] = doses;
    const dueAt = first?.dueAt ?? "00:00";
    const isDone = first?.status !== "pending";
    return {
      id: `doses-${key}`,
      kind: "doses" as const,
      sortKey: dueAt,
      time: formatClock(dueAt),
      title: doses.map((dose) => dose.name).join(" + "),
      // A dose still due says nothing more than its time and chip, so it carries no extra line.
      description: isDone ? doses.map((dose) => `${dose.name} ${dose.dose}`).join(", ") : undefined,
      isDone,
      ...(isDone ? doseChip(doses) : { chip: "Due", tone: "neutral" as const }),
    };
  });
}

function callEntry(lastCall: CallSummary | undefined, aiName: string, date: string): Sortable[] {
  if (!lastCall || lastCall.status !== "completed") return [];
  // The last call may be from an earlier day; only today's belongs in today's timeline.
  if (indiaDate.format(new Date(lastCall.startedAt)) !== date) return [];
  return [
    {
      id: `call-${lastCall.id}`,
      kind: "call",
      sortKey: clockOf(lastCall.startedAt),
      time: formatTime(lastCall.startedAt),
      title: `${aiName}'s call`,
      chip: "Answered",
      tone: "fine",
      isDone: true,
      // The headline already gives the call summary; here it is only how long they spoke.
      description: `Spoke for ${formatDuration(lastCall.durationSeconds)}.`,
      callId: lastCall.id,
    },
  ];
}

function mealEntries(meals: Meal[]): Sortable[] {
  return meals.map((meal) => ({
    id: `meal-${meal.meal}`,
    kind: "meal" as const,
    sortKey: MEAL_SLOT[meal.meal].key,
    time: MEAL_SLOT[meal.meal].word,
    title: meal.items.join(", "),
    chip: meal.dietFlag ? "Diet note" : "Eaten",
    tone: meal.dietFlag ? ("attention" as const) : ("fine" as const),
    isDone: true,
    description: meal.dietFlag ?? meal.quantity ?? undefined,
  }));
}

/**
 * Today as one timeline: doses, the call, meals, what she mentioned, the next call and the doses
 * still due, sorted by time of day. Pure, so the order is tested.
 */
export function buildHerDay(
  snapshot: TodaySnapshot,
  lastCall: CallSummary | undefined,
  aiName: string,
): HerDayEntry[] {
  const symptoms: Sortable[] = snapshot.symptoms.map((symptom, index) => ({
    id: `symptom-${index}`,
    kind: "symptom",
    sortKey: SYMPTOM_SLOT,
    time: "On the call",
    title: symptom.detail,
    chip: "Mentioned",
    tone: "attention",
    isDone: true,
  }));
  const nextCallAt = snapshot.call.nextCallAt;
  // A call tomorrow belongs at the end of today's list, not at its morning time.
  const isTomorrow =
    nextCallAt !== null && indiaDate.format(new Date(nextCallAt)) !== snapshot.date;
  const nextCall: Sortable[] = nextCallAt
    ? [
        {
          id: "next-call",
          kind: "next-call",
          sortKey: isTomorrow ? `24:${clockOf(nextCallAt)}` : clockOf(nextCallAt),
          time: isTomorrow ? `Tomorrow, ${formatTime(nextCallAt)}` : formatTime(nextCallAt),
          title: `Next call with ${aiName}`,
          chip: "Scheduled",
          tone: "neutral",
          isDone: false,
        },
      ]
    : [];

  return [
    ...doseEntries(snapshot.medicines),
    ...callEntry(lastCall, aiName, snapshot.date),
    ...mealEntries(snapshot.meals),
    ...symptoms,
    ...nextCall,
  ]
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map(({ sortKey: _sortKey, ...entry }) => entry);
}
