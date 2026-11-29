import { ActivityHeatmap } from "@/components/ui/activity-heatmap";
import { TrendPanel, type TrendsFeed } from "./TrendPanel";

interface CallsAnsweredCardProps {
  feed: TrendsFeed;
  windowName: string;
  className?: string;
}

/** A calendar of the days she answered the call, with a plain count under the title. */
export function CallsAnsweredCard({ feed, windowName, className }: CallsAnsweredCardProps) {
  return (
    <TrendPanel title="Calls answered" feed={feed} className={className}>
      {(points) => (
        <div className="space-y-4">
          <p className="text-sm text-ink-soft">
            Answered {points.filter((point) => point.callAnswered).length} of {points.length} days.
            Shaded days were answered; empty days were not.
          </p>
          <ActivityHeatmap
            data={points.map((point) => ({
              date: point.date,
              value: point.callAnswered ? 1 : 0,
            }))}
            endDate={points.at(-1)?.date}
            weeks={Math.ceil(points.length / 7) + 1}
            color="var(--tulsi)"
            unit="calls answered"
            ariaLabel={`Calls answered, ${windowName}`}
          />
        </div>
      )}
    </TrendPanel>
  );
}
