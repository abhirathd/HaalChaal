import type { TrendPoint } from "@haalchaal/contracts";
import { useId, useState } from "react";
import { DotTracker } from "@/components/signature/DotTracker";
import { Button } from "@/components/ui/button";
import { toDotDay, type TrendMetric } from "../day-status";
import { MetricChart } from "./MetricChart";
import { MetricTable } from "./MetricTable";

interface MetricCardProps {
  title: string;
  /** One plain sentence on what the chart shows. */
  description: string;
  metric: TrendMetric;
  points: TrendPoint[];
  /** "last 30 days": names the window in the tracker label. */
  windowName: string;
  colour: string;
  yDomain: [number, number];
  yTicks: number[];
  formatYTick: (tick: number) => string;
  valueSuffix: string;
}

/** One metric on paper: a chart with a table alternative and a dot for every day under it. */
export function MetricCard({
  title,
  description,
  metric,
  points,
  windowName,
  colour,
  yDomain,
  yTicks,
  formatYTick,
  valueSuffix,
}: MetricCardProps) {
  const [isTableShown, setIsTableShown] = useState(false);
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="space-y-4 rounded-xl border border-line bg-paper p-5"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 id={headingId} className="font-display text-xl font-bold">
            {title}
          </h2>
          <p className="text-sm text-ink-soft">{description}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          aria-pressed={isTableShown}
          onClick={() => setIsTableShown((current) => !current)}
        >
          {isTableShown ? "Show as chart" : "Show as table"}
        </Button>
      </header>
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
    </section>
  );
}
