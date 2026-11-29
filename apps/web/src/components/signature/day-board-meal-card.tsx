import type { Meal } from "@haalchaal/contracts";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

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
      className={cn(
        "rounded-lg border border-l-4 border-line bg-paper p-3",
        meal.dietFlag ? "border-l-haldi" : "border-l-line",
      )}
    >
      <p className="font-medium text-ink">{MEAL_NAMES[meal.meal]}</p>
      {details ? <p className="text-sm text-ink-soft">{details}</p> : null}
      {meal.dietFlag ? <p className="text-sm font-medium text-haldi-ink">{meal.dietFlag}</p> : null}
    </motion.li>
  );
}
