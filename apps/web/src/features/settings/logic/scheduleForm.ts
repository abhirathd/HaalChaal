import type { Parent, UpdateParentBody } from "@haalchaal/contracts";
import type { ScheduleTask } from "@/components/ui/schedule-planner";

export interface ScheduleForm {
  callTimes: string[];
  maxCallMinutes: string;
}

export type ScheduleErrors = Partial<Record<"callTimes" | "maxCallMinutes", string>>;

export const scheduleToForm = (parent: Parent): ScheduleForm => ({
  callTimes: [...parent.callTimes].sort(),
  maxCallMinutes: String(parent.maxCallMinutes),
});

export const scheduleToBody = (form: ScheduleForm): UpdateParentBody => ({
  callTimes: form.callTimes,
  maxCallMinutes: Number(form.maxCallMinutes),
});

export function validateSchedule(form: ScheduleForm): ScheduleErrors {
  const errors: ScheduleErrors = {};
  if (form.callTimes.length === 0) errors.callTimes = "Add at least one time for Maya to call.";
  const minutes = Number(form.maxCallMinutes);
  if (!/^\d+$/.test(form.maxCallMinutes.trim()) || minutes < 3 || minutes > 30) {
    errors.maxCallMinutes = "Choose a whole number of minutes from 3 to 30.";
  }
  return errors;
}

export const minutesSinceMidnight = (clock: string): number => {
  const [hours = "0", minutes = "0"] = clock.split(":");
  return Number(hours) * 60 + Number(minutes);
};

export const toLocalDate = (day: Date): string =>
  `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;

/** One planner entry per call time per day, so the week shows how often Maya will ring. */
export function buildCallTasks(
  callTimes: string[],
  firstDay: Date,
  dayCount: number,
  durationMinutes: number,
  title: string,
): ScheduleTask[] {
  return Array.from({ length: dayCount }, (_unused, offset) => {
    const day = new Date(firstDay.getFullYear(), firstDay.getMonth(), firstDay.getDate() + offset);
    return callTimes.map((clock) => ({
      id: `${toLocalDate(day)}-${clock}`,
      title,
      date: toLocalDate(day),
      start: minutesSinceMidnight(clock),
      duration: durationMinutes,
      done: false,
      color: "indigo" as const,
    }));
  }).flat();
}
