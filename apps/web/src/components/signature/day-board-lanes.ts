import type { Meal, MedicineDose } from "@haalchaal/contracts";

export type DayLaneId = "morning" | "afternoon" | "evening";

export const DAY_LANE_IDS: DayLaneId[] = ["morning", "afternoon", "evening"];

export const DAY_LANE_TITLES: Record<DayLaneId, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
};

export type DayCard =
  | { kind: "dose"; layoutId: string; dose: MedicineDose }
  | { kind: "meal"; layoutId: string; meal: Meal };

export interface DayLane {
  id: DayLaneId;
  due: DayCard[];
  done: DayCard[];
}

/** Morning before 12:00, afternoon until 16:59, evening from 17:00. */
export function laneForClock(clock: string): DayLaneId {
  const hour = Number(clock.slice(0, 2));
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

const MEAL_LANES: Record<Meal["meal"], DayLaneId> = {
  breakfast: "morning",
  lunch: "afternoon",
  snack: "afternoon",
  dinner: "evening",
};

/** Sorts doses and meals into lanes; only pending doses are Due, everything reported is Done. */
export function buildDayLanes(medicines: MedicineDose[], meals: Meal[]): DayLane[] {
  const laneById: Record<DayLaneId, DayLane> = {
    morning: { id: "morning", due: [], done: [] },
    afternoon: { id: "afternoon", due: [], done: [] },
    evening: { id: "evening", due: [], done: [] },
  };

  const sortedDoses = [...medicines].sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  for (const dose of sortedDoses) {
    const lane = laneById[laneForClock(dose.dueAt)];
    const card: DayCard = { kind: "dose", layoutId: `dose-${dose.medicineId}-${dose.dueAt}`, dose };
    (dose.status === "pending" ? lane.due : lane.done).push(card);
  }
  for (const meal of meals) {
    laneById[MEAL_LANES[meal.meal]].done.push({
      kind: "meal",
      layoutId: `meal-${meal.meal}`,
      meal,
    });
  }
  return DAY_LANE_IDS.map((id) => laneById[id]);
}
