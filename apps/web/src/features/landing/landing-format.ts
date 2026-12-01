import type { LanguageCode, TodaySnapshot } from "@haalchaal/contracts";

const LANGUAGE_NAMES: Partial<Record<LanguageCode, string>> = {
  hi: "Hindi",
  en: "English",
  mr: "Marathi",
  gu: "Gujarati",
  ta: "Tamil",
};

/** "08:00" becomes "8:00 am"; "20:00" becomes "8:00 pm". */
export function clockLabel(time: string): string {
  const [hourText = "0", minute = "00"] = time.split(":");
  const hour = Number(hourText);
  const period = hour >= 12 ? "pm" : "am";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${period}`;
}

/** 412 seconds becomes "6 min 52 s". */
export function durationLabel(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes} min ${seconds} s`;
}

/** The language of a turn as a reader would say it, falling back to the raw code. */
export function languageName(code: LanguageCode): string {
  return LANGUAGE_NAMES[code] ?? code;
}

/** The short "Her day" list on the Today preview: medicines first, then meals. */
export function herDayLines(snapshot: TodaySnapshot): string[] {
  const medicineLines = snapshot.medicines.map(
    (dose) => `${clockLabel(dose.dueAt)}  ${dose.name} ${dose.dose}, ${dose.status}`,
  );
  const mealLines = snapshot.meals.map((meal) => {
    const name = meal.meal.charAt(0).toUpperCase() + meal.meal.slice(1);
    return `${name}: ${meal.items.join(", ").toLowerCase()}`;
  });
  return [...medicineLines.slice(0, 2), ...mealLines, ...medicineLines.slice(2)];
}
