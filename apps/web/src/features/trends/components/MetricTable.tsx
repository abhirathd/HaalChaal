import type { TrendPoint } from "@haalchaal/contracts";
import { metricValue, type TrendMetric } from "../day-status";
import { formatDate } from "@/lib/format";

interface MetricTableProps {
  caption: string;
  metric: TrendMetric;
  points: TrendPoint[];
  /** "%" for percentages, " of 5" for mood. */
  valueSuffix: string;
}

/** The same numbers as a metric chart, as a table for screen readers and anyone who prefers it. */
export function MetricTable({ caption, metric, points, valueSuffix }: MetricTableProps) {
  return (
    <div className="max-h-72 overflow-auto rounded-[14px] border border-line">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-paper">
          <tr className="border-b border-line">
            <th scope="col" className="px-3 py-2 font-medium">
              Date
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Value
            </th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => {
            const value = metricValue(point, metric);
            return (
              <tr key={point.date} className="border-b border-line last:border-0">
                <th scope="row" className="px-3 py-2 font-normal">
                  {formatDate(point.date)}
                </th>
                <td className={value === null ? "px-3 py-2 text-ink-soft" : "px-3 py-2"}>
                  {value === null ? "No call" : `${value}${valueSuffix}`}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
