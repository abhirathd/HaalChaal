import type { Meal } from "@haalchaal/contracts";

const MEAL_NAMES: Record<Meal["meal"], string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};

export function MealList({ meals }: { meals: Meal[] }) {
  if (meals.length === 0) {
    return <p className="text-ink-soft">No meals logged yet today.</p>;
  }

  return (
    <dl className="divide-y">
      {meals.map((meal) => (
        <div key={meal.meal} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr]">
          <dt className="text-ink-soft">{MEAL_NAMES[meal.meal]}</dt>
          <dd>
            <span className="font-medium">{meal.items.join(", ")}</span>
            {meal.quantity && (
              <span className="text-ink-soft"> ({meal.quantity.toLowerCase()})</span>
            )}
            {meal.dietFlag && (
              <p className="mt-1 w-fit rounded-md bg-haldi-soft px-2 py-0.5 text-sm text-haldi-ink">
                {meal.dietFlag}
              </p>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
