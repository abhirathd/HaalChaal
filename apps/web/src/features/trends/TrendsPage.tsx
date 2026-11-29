import { useMemo, useState } from "react";
import { PageGrid } from "@/components/layout/PageGrid";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/layout/Panel";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiQuery } from "@/lib/api/hooks";
import { CallsAnsweredCard } from "./components/CallsAnsweredCard";
import { MetricCard } from "./components/MetricCard";
import type { TrendsFeed } from "./components/TrendPanel";
import { TrendsHeader } from "./components/TrendsHeader";
import { WindowTabs } from "./components/WindowTabs";
import { splitWindows, windowOptions, type WindowDays } from "./trend-windows";

const moodTicks = [1, 2, 3, 4, 5];
const percentTicks = [0, 25, 50, 75, 100];

function formatMoodTick(tick: number): string {
  if (tick === 1) return "1 low";
  if (tick === 5) return "5 good";
  return String(tick);
}

/**
 * Trends on a 12-column grid: the dot tracker is the focal panel, beside the calls calendar,
 * then one chart per metric. Each panel loads and fails on its own.
 */
export function TrendsPage() {
  const parentId = useParentId();
  const [days, setDays] = useState<WindowDays>(30);
  const parent = useApiQuery("parents.get", { params: { parentId } });
  const trends = useApiQuery("trends.get", { params: { parentId }, query: { days: "90" } });

  const windows = useMemo(() => splitWindows(trends.data?.points ?? [], days), [trends.data, days]);
  const addressAs = parent.data?.addressAs ?? "Your parent";
  const windowName =
    windowOptions.find((option) => option.days === days)?.label.toLowerCase() ?? "";

  const feed: TrendsFeed = {
    points: trends.data ? windows.current : undefined,
    isError: trends.isError,
    error: trends.error,
    onRetry: () => void trends.refetch(),
  };
  const hasNoAnsweredCalls =
    trends.data !== undefined && !trends.data.points.some((point) => point.callAnswered);

  return (
    <>
      <PageHeader
        title="Trends"
        description="This is a trend, not a diagnosis. Talk to her doctor about anything that worries you."
        actions={<WindowTabs days={days} onDaysChange={setDays} />}
      />
      {hasNoAnsweredCalls ? (
        <PageGrid>
          <Panel title="Trends appear after a few calls" className="md:col-span-12">
            <p className="text-ink-soft">
              {addressAs} needs about a week of calls to show a trend. Mood, memory and medicine
              charts will fill this page.
            </p>
          </Panel>
        </PageGrid>
      ) : (
        <PageGrid>
          <div className="min-w-0 md:col-span-7">
            <TrendsHeader days={days} windows={windows} feed={feed} addressAs={addressAs} />
          </div>
          <CallsAnsweredCard feed={feed} windowName={windowName} className="md:col-span-5" />
          <MetricCard
            title="Mood"
            description="How she sounded on each call, from 1 (low) to 5 (good)."
            metric="mood"
            feed={feed}
            windowName={windowName}
            colour="var(--neel)"
            yDomain={[1, 5]}
            yTicks={moodTicks}
            formatYTick={formatMoodTick}
            valueSuffix=" of 5"
            className="md:col-span-7"
          />
          <MetricCard
            title="Memory recall"
            description="How much of the day before she remembered, as a percentage."
            metric="recall"
            feed={feed}
            windowName={windowName}
            colour="var(--neel)"
            yDomain={[0, 100]}
            yTicks={percentTicks}
            formatYTick={(tick) => `${tick}%`}
            valueSuffix="%"
            className="md:col-span-5"
          />
          <MetricCard
            title="Medicines taken"
            description="The share of her medicines she says she took."
            metric="adherence"
            feed={feed}
            windowName={windowName}
            colour="var(--tulsi)"
            yDomain={[0, 100]}
            yTicks={percentTicks}
            formatYTick={(tick) => `${tick}%`}
            valueSuffix="%"
            className="md:col-span-12"
          />
        </PageGrid>
      )}
    </>
  );
}
