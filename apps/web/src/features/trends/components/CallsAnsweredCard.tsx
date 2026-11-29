import type { TrendPoint } from "@haalchaal/contracts";
import { useId } from "react";
import { ActivityHeatmap } from "@/components/ui/activity-heatmap";

interface CallsAnsweredCardProps {
  points: TrendPoint[];
  windowName: string;
}

/** A calendar of the days Maya answered the call, with a plain count under it. */
export function CallsAnsweredCard({ points, windowName }: CallsAnsweredCardProps) {
  const headingId = useId();
  const answeredCount = points.filter((point) => point.callAnswered).length;

  return (
    <section
      aria-labelledby={headingId}
      className="space-y-4 rounded-xl border border-line bg-paper p-5"
    >
      <header className="space-y-1">
        <h2 id={headingId} className="font-display text-xl font-bold">
          Calls answered
        </h2>
        <p className="text-sm text-ink-soft">
          Answered {answeredCount} of {points.length} days. Shaded days were answered; empty days
          were not.
        </p>
      </header>
      <ActivityHeatmap
        data={points.map((point) => ({ date: point.date, value: point.callAnswered ? 1 : 0 }))}
        endDate={points.at(-1)?.date}
        weeks={Math.ceil(points.length / 7) + 1}
        color="var(--tulsi)"
        unit="calls answered"
        ariaLabel={`Calls answered, ${windowName}`}
      />
    </section>
  );
}
