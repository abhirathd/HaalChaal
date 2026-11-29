import type { Meal, MedicineDose } from "@haalchaal/contracts";
import { LayoutGroup } from "motion/react";
import { cn } from "@/lib/utils";
import { DayBoardLane } from "./day-board-lane";
import { buildDayLanes } from "./day-board-lanes";

export interface DayBoardProps {
  /** Today's doses; a dose with status "pending" sits under Due, every other status under Done. */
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
 * Today at a glance in three lanes (Morning, Afternoon, Evening). Doses and meals are cards
 * that move from Due to Done with a layout animation when a call reports them.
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
