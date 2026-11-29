import type { Meal, MedicineDose } from "@haalchaal/contracts";
import { LayoutGroup } from "motion/react";
import { cn } from "@/lib/utils";
import { DayBoardLane } from "./day-board-lane";
import { buildDayLanes } from "./day-board-lanes";

export interface DayBoardProps {
  /** Today's doses; each card shows its status as a chip. */
  medicines: MedicineDose[];
  /** Meals reported today. Breakfast is morning, lunch and snacks afternoon, dinner evening. */
  meals: Meal[];
  /** The helper's name for copy such as "Maya will ask at 8:00 pm". */
  aiName: string;
  /** How the parent is addressed, for copy such as "Aai took it". */
  addressAs: string;
  className?: string;
}

/**
 * The day in three lanes (Morning, Afternoon, Evening). Each dose and meal is a card with its
 * status as a chip; a card re-orders with a layout animation when a call changes its status.
 */
export function DayBoard({ medicines, meals, aiName, addressAs, className }: DayBoardProps) {
  const lanes = buildDayLanes(medicines, meals);
  return (
    <section
      aria-label="Today's medicines and meals"
      className={cn("grid grid-cols-1 gap-6 md:grid-cols-3", className)}
    >
      <LayoutGroup>
        {lanes.map((lane) => (
          <DayBoardLane key={lane.id} lane={lane} aiName={aiName} addressAs={addressAs} />
        ))}
      </LayoutGroup>
    </section>
  );
}
