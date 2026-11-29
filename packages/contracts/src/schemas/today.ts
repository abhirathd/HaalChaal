import { z } from "zod";
import { ClockTime, Id, IsoDate, IsoDateTime } from "./common";

export const MedicineStatus = z.enum(["taken", "not_taken", "unclear", "pending"]);
export type MedicineStatus = z.infer<typeof MedicineStatus>;

export const MedicineDose = z.object({
  medicineId: Id,
  name: z.string(),
  dose: z.string(),
  dueAt: ClockTime,
  status: MedicineStatus,
  /** True when the parent has the dementia flag: her answer is logged but not trusted. */
  unverified: z.boolean(),
});
export type MedicineDose = z.infer<typeof MedicineDose>;

export const Meal = z.object({
  meal: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  items: z.array(z.string()),
  quantity: z.string().nullable(),
  /** Set when the food clashes with a condition, e.g. sweets with diabetes. */
  dietFlag: z.string().nullable(),
});
export type Meal = z.infer<typeof Meal>;

export const MoodScore = z.int().min(1).max(5);

export const Mood = z.object({
  score: MoodScore.nullable(),
  label: z.string(),
  confidence: z.enum(["low", "medium", "high"]),
  source: z.enum(["oruk_and_llm", "llm_only"]),
});
export type Mood = z.infer<typeof Mood>;

export const CallState = z.object({
  status: z.enum(["scheduled", "in_progress", "done", "missed"]),
  lastCallAt: IsoDateTime.nullable(),
  nextCallAt: IsoDateTime.nullable(),
  durationSeconds: z.int().nonnegative().nullable(),
});
export type CallState = z.infer<typeof CallState>;

export const Symptom = z.object({
  type: z.enum(["pain", "sleep", "activity", "appetite", "other"]),
  detail: z.string(),
});

export const TodaySnapshot = z.object({
  parentId: Id,
  date: IsoDate,
  call: CallState,
  /** One plain sentence for the top of the page. */
  headline: z.string(),
  medicines: z.array(MedicineDose),
  meals: z.array(Meal),
  symptoms: z.array(Symptom),
  mood: Mood,
  familyMessage: z.string().nullable(),
  openAlertCount: z.int().nonnegative(),
});
export type TodaySnapshot = z.infer<typeof TodaySnapshot>;
