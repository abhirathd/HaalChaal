import type { TrendPoint } from "@haalchaal/contracts";
import { EvilLineChart } from "@/components/evilcharts/charts/recharts-line-chart";
import { metricValue, type TrendMetric } from "../day-status";

interface MetricChartProps {
  metric: TrendMetric;
  points: TrendPoint[];
  /** Name shown in the hover tooltip. */
  seriesLabel: string;
  /** CSS variable for the line, such as "var(--neel)". */
  colour: string;
  yDomain: [number, number];
  yTicks: number[];
  formatYTick: (tick: number) => string;
}

const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Kolkata",
});

const toShortDate = (isoDate: string) => shortDate.format(new Date(`${isoDate}T12:00:00+05:30`));

/** A single-series line chart of one metric; days without a call leave a gap in the line. */
export function MetricChart({
  metric,
  points,
  seriesLabel,
  colour,
  yDomain,
  yTicks,
  formatYTick,
}: MetricChartProps) {
  const data = points.map((point) => ({
    label: toShortDate(point.date),
    value: metricValue(point, metric),
  }));

  return (
    <EvilLineChart
      className="h-56 w-full"
      data={data}
      xDataKey="label"
      config={{ value: { label: seriesLabel, colors: { light: [colour], dark: [colour] } } }}
    >
      <EvilLineChart.Grid />
      <EvilLineChart.XAxis dataKey="label" interval="preserveStartEnd" />
      <EvilLineChart.YAxis domain={yDomain} ticks={yTicks} tickFormatter={formatYTick} />
      <EvilLineChart.Tooltip />
      <EvilLineChart.Line dataKey="value" strokeWidth={2} curveType="monotone" />
    </EvilLineChart>
  );
}
