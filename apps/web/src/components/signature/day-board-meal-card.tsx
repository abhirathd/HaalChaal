import type { Meal } from "@haalchaal/contracts";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";

interface DayBoardMealCardProps {
  meal: Meal;
  layoutId: string;
}

const MEAL_NAMES: Record<Meal["meal"], string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};

/** One reported meal as a card; a diet flag turns it haldi and is spelled out in words. */
export function DayBoardMealCard({ meal, layoutId }: DayBoardMealCardProps) {
  const details = [meal.items.join(", "), meal.quantity].filter(Boolean).join(". ");
  return (
    <motion.li
      layout
      layoutId={layoutId}
      className="rounded-[14px] border border-line bg-paper p-3"
    >
      <div className="flex min-w-0 items-center justify-between gap-2">
        <p className="truncate font-medium whitespace-nowrap text-ink">{MEAL_NAMES[meal.meal]}</p>
        <Badge variant={meal.dietFlag ? "attention" : "fine"} className="shrink-0 rounded-[10px]">
          {meal.dietFlag ? "Diet note" : "Eaten"}
        </Badge>
      </div>
      {details ? <p className="text-sm text-ink-soft">{details}</p> : null}
      {meal.dietFlag ? <p className="text-sm font-medium text-haldi-ink">{meal.dietFlag}</p> : null}
    </motion.li>
  );
}
