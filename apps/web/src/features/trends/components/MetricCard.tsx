import type { TrendPoint } from "@haalchaal/contracts";
import { useState } from "react";
import { DotTracker } from "@/components/signature/DotTracker";
import { Button } from "@/components/ui/button";
import { toDotDay, type TrendMetric } from "../day-status";
import { MetricChart } from "./MetricChart";
import { MetricTable } from "./MetricTable";
import { TrendPanel, type TrendsFeed } from "./TrendPanel";

interface MetricCardProps {
  title: string;
  /** One plain sentence on what the chart shows. */
  description: string;
  metric: TrendMetric;
  feed: TrendsFeed;
  /** "last 30 days": names the window in the tracker label. */
  windowName: string;
  colour: string;
  yDomain: [number, number];
  yTicks: number[];
  formatYTick: (tick: number) => string;
  valueSuffix: string;
  className?: string;
}

/** One metric in a panel: a chart with a table alternative and a dot for every day under it. */
export function MetricCard({
  title,
  description,
  metric,
  feed,
  windowName,
  colour,
  yDomain,
  yTicks,
  formatYTick,
  valueSuffix,
  className,
}: MetricCardProps) {
  const [isTableShown, setIsTableShown] = useState(false);

  const toggle = (
    <Button
      variant="outline"
      size="sm"
      className="min-h-11 rounded-control"
      aria-pressed={isTableShown}
      onClick={() => setIsTableShown((current) => !current)}
    >
      {isTableShown ? "Show as chart" : "Show as table"}
    </Button>
  );

  const body = (points: TrendPoint[]) => (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">{description}</p>
      {isTableShown ? (
        <MetricTable
          caption={`${title}, ${windowName}`}
          metric={metric}
          points={points}
          valueSuffix={valueSuffix}
        />
      ) : (
        <MetricChart
          metric={metric}
          points={points}
          seriesLabel={title}
          colour={colour}
          yDomain={yDomain}
          yTicks={yTicks}
          formatYTick={formatYTick}
        />
      )}
      <DotTracker
        mode="days"
        label={`${title}, ${windowName}`}
        days={points.map((point) => toDotDay(point, metric))}
      />
    </div>
  );

  return (
    <TrendPanel title={title} feed={feed} action={toggle} className={className}>
      {body}
    </TrendPanel>
  );
}
