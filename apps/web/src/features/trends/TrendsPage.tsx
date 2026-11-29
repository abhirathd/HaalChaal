import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/states/EmptyState";
import { LoadError } from "@/components/states/LoadError";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiQuery } from "@/lib/api/hooks";
import { CallsAnsweredCard } from "./components/CallsAnsweredCard";
import { MetricCard } from "./components/MetricCard";
import { TrendsHeader } from "./components/TrendsHeader";
import { TrendsSkeleton } from "./components/TrendsSkeleton";
import { splitWindows, windowOptions, type WindowDays } from "./trend-windows";

const moodTicks = [1, 2, 3, 4, 5];
const percentTicks = [0, 25, 50, 75, 100];

function formatMoodTick(tick: number): string {
  if (tick === 1) return "1 low";
  if (tick === 5) return "5 good";
  return String(tick);
}

/** Trends: how mood, memory and medicines have moved over the last 7, 30 or 90 days. */
export function TrendsPage() {
  const parentId = useParentId();
  const [days, setDays] = useState<WindowDays>(30);
  const parent = useApiQuery("parents.get", { params: { parentId } });
  const trends = useApiQuery("trends.get", { params: { parentId }, query: { days: "90" } });

  const windows = useMemo(() => splitWindows(trends.data?.points ?? [], days), [trends.data, days]);
  const addressAs = parent.data?.addressAs ?? "Your parent";
  const windowName =
    windowOptions.find((option) => option.days === days)?.label.toLowerCase() ?? "";

  if (trends.isPending) return <TrendsSkeleton />;
  if (trends.isError) {
    return (
      <LoadError title="Trends could not load" error={trends.error} onRetry={trends.refetch} />
    );
  }

  const { current } = windows;
  const hasAnsweredCalls = trends.data.points.some((point) => point.callAnswered);

  return (
    <>
      <PageHeader
        title="Trends"
        description="This is a trend, not a diagnosis. Talk to her doctor about anything that worries you."
      />
      {!hasAnsweredCalls ? (
        <EmptyState
          title="Trends appear after a few calls"
          description={`${addressAs} needs about a week of calls to show a trend.`}
        />
      ) : (
        <div className="space-y-6">
          <TrendsHeader days={days} onDaysChange={setDays} windows={windows} />
          <div className="grid gap-6 lg:grid-cols-2">
            <MetricCard
              title="Mood"
              description="How she sounded on each call, from 1 (low) to 5 (good)."
              metric="mood"
              points={current}
              windowName={windowName}
              colour="var(--neel)"
              yDomain={[1, 5]}
              yTicks={moodTicks}
              formatYTick={formatMoodTick}
              valueSuffix=" of 5"
            />
            <MetricCard
              title="Memory recall"
              description="How much of the day before she remembered, as a percentage."
              metric="recall"
              points={current}
              windowName={windowName}
              colour="var(--neel)"
              yDomain={[0, 100]}
              yTicks={percentTicks}
              formatYTick={(tick) => `${tick}%`}
              valueSuffix="%"
            />
            <MetricCard
              title="Medicines taken"
              description="The share of her medicines she says she took."
              metric="adherence"
              points={current}
              windowName={windowName}
              colour="var(--tulsi)"
              yDomain={[0, 100]}
              yTicks={percentTicks}
              formatYTick={(tick) => `${tick}%`}
              valueSuffix="%"
            />
            <CallsAnsweredCard points={current} windowName={windowName} />
          </div>
        </div>
      )}
    </>
  );
}
