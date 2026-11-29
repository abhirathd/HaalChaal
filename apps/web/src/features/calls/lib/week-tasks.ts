import type { CallSummary } from "@haalchaal/contracts";
import type { ScheduleTask, ScheduleTaskColor } from "@/components/ui/schedule-planner";
import { callTypeLabel } from "./call-labels";

const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const MINIMUM_BLOCK_MINUTES = 15;

const COLOR_BY_STATUS: Record<CallSummary["status"], ScheduleTaskColor> = {
  completed: "emerald",
  no_answer: "rose",
  dropped: "rose",
  queued: "indigo",
  ringing: "indigo",
  in_progress: "indigo",
};

/** The calendar date (YYYY-MM-DD) of a moment in India time. */
export const indiaDate = (moment: Date): string =>
  new Date(moment.getTime() + INDIA_OFFSET_MS).toISOString().slice(0, 10);

const indiaMinutes = (moment: Date): number => {
  const shifted = new Date(moment.getTime() + INDIA_OFFSET_MS);
  return shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
};

/** Calls from the last seven days as planner blocks: green answered, red missed, blue under way. */
export function callsToWeekTasks(calls: CallSummary[], now: Date): ScheduleTask[] {
  return calls
    .filter((call) => {
      const age = now.getTime() - new Date(call.startedAt).getTime();
      return age >= 0 && age <= WEEK_MS;
    })
    .map((call) => {
      const startedAt = new Date(call.startedAt);
      return {
        id: call.id,
        title: callTypeLabel(call.type),
        date: indiaDate(startedAt),
        start: indiaMinutes(startedAt),
        duration: Math.max(MINIMUM_BLOCK_MINUTES, Math.ceil(call.durationSeconds / 60)),
        done: call.status === "completed",
        color: COLOR_BY_STATUS[call.status],
      };
    });
}
