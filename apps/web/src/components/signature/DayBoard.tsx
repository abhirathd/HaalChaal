import type { Meal, MedicineDose } from "@haalchaal/contracts";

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
 * Placeholder: the S1 agent builds the real board against these props.
 */
export function DayBoard({ medicines, meals, className }: DayBoardProps) {
  return (
    <section aria-label="Today's medicines and meals" className={className}>
      <p className="text-ink-soft">
        {medicines.length} doses and {meals.length} meals today.
      </p>
    </section>
  );
}
