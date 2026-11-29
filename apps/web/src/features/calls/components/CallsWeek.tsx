import type { CallSummary } from "@haalchaal/contracts";
import { useMemo } from "react";
import { Panel } from "@/components/layout/Panel";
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
    <Panel title="This week">
      <p className="mb-4 text-sm text-ink-soft">Green blocks were answered, red were missed.</p>
      <SchedulePlanner
        tasks={tasks}
        initialDate={indiaDate(now)}
        initialView="week"
        syncLabel="Up to date"
      />
    </Panel>
  );
}
