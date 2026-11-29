import { DotTracker } from "@/components/signature/DotTracker";
import { formatDate } from "@/lib/format";
import { TrendPanel, type TrendsFeed } from "./TrendPanel";

interface CallsAnsweredCardProps {
  feed: TrendsFeed;
  windowName: string;
  className?: string;
}

/**
 * One dot per day: filled when she answered, an empty ring when she did not, so the shape
 * carries the meaning as well as the colour.
 */
export function CallsAnsweredCard({ feed, windowName, className }: CallsAnsweredCardProps) {
  return (
    <TrendPanel title="Calls answered" feed={feed} className={className}>
      {(points) => {
        const answered = points.filter((point) => point.callAnswered).length;
        return (
          <div className="space-y-4">
            <p className="text-ink-soft">
              Answered {answered} of {points.length} days, {windowName.toLowerCase()}.
            </p>
            <DotTracker
              mode="days"
              label="Filled dot: answered. Empty ring: no answer."
              days={points.map((point) => ({
                date: point.date,
                status: point.callAnswered ? "fine" : "urgent",
                note: point.callAnswered ? "Answered" : `No answer on ${formatDate(point.date)}`,
              }))}
            />
          </div>
        );
      }}
    </TrendPanel>
  );
}
