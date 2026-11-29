import type { CallSummary } from "@haalchaal/contracts";
import { useMemo } from "react";
import { SchedulePlanner } from "@/components/ui/schedule-planner";
import { callsToWeekTasks, indiaDate } from "../lib/week-tasks";

interface CallsWeekProps {
  calls: CallSummary[];
}

/** This week's calls on a calendar: green answered, red missed, blue under way. */
export function CallsWeek({ calls }: CallsWeekProps) {
  const now = useMemo(() => new Date(), []);
  const tasks = useMemo(() => callsToWeekTasks(calls, now), [calls, now]);

  return (
    <section aria-labelledby="calls-week-heading" className="space-y-3">
      <h2 id="calls-week-heading" className="text-xl font-bold">
        This week
      </h2>
      <p className="text-sm text-ink-soft">Green blocks were answered, red were missed.</p>
      <SchedulePlanner
        tasks={tasks}
        initialDate={indiaDate(now)}
        initialView="week"
        syncLabel="Up to date"
      />
    </section>
  );
}
