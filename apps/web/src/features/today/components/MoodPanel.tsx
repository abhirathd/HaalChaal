import type { Mood, TrendPoint } from "@haalchaal/contracts";
import { InteractiveAreaChart } from "@/components/ui/interactive-area-chart";
import { formatDate } from "@/lib/format";
import { PanelError, PanelSkeleton, TodayPanel } from "./TodayPanel";

const MOOD_WORDS = ["", "Low", "Quiet", "Steady", "Good", "Cheerful"];
const moodWord = (score: number) => MOOD_WORDS[Math.round(score)] ?? "";
const shortDate = (ms: number) => formatDate(new Date(ms).toISOString().slice(0, 10));

interface MoodPanelProps {
  mood: Mood | undefined;
  points: TrendPoint[] | undefined;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

/** Today's mood in words, with the last seven days as a small neel line. */
export function MoodPanel({ mood, points, isError, error, onRetry }: MoodPanelProps) {
  const week = (points ?? [])
    .slice(-7)
    .flatMap((point) =>
      point.mood === null
        ? []
        : [{ date: Date.parse(`${point.date}T12:00:00Z`), value: point.mood }],
    );

  return (
    <TodayPanel title="Mood" className="h-full">
      {isError ? (
        <PanelError error={error} onRetry={onRetry} />
      ) : !mood || !points ? (
        <PanelSkeleton label="Loading mood" lines={3} />
      ) : (
        <div className="space-y-3">
          <p className="font-display text-2xl leading-tight">{mood.label}</p>
          {week.length > 1 ? (
            <div aria-label={`Mood over the last ${week.length} days`} role="img">
              <InteractiveAreaChart
                compact
                height={72}
                data={{ mood: week }}
                color="var(--neel)"
                formatValue={moodWord}
                formatDate={shortDate}
                domain={[1, 5]}
              />
            </div>
          ) : (
            <p className="text-sm text-ink-soft">A week of calls will draw a line here.</p>
          )}
          <p className="text-sm text-ink-soft">A trend, not a diagnosis.</p>
        </div>
      )}
    </TodayPanel>
  );
}
