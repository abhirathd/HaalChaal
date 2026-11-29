import { DotTracker, type DotMetric } from "@/components/signature/DotTracker";
import {
  averageAdherence,
  averageRecall,
  callsAnsweredPercent,
  previousWindowLabel,
  type TrendWindows,
  type WindowDays,
} from "../trend-windows";
import { TrendPanel, type TrendsFeed } from "./TrendPanel";

interface TrendsHeaderProps {
  days: WindowDays;
  windows: TrendWindows;
  feed: TrendsFeed;
  addressAs: string;
}

function buildMetrics({ current, previous }: TrendWindows): DotMetric[] {
  const candidates: {
    label: string;
    tone: DotMetric["tone"];
    value: number | null;
    previous: number | null;
  }[] = [
    {
      label: "Medicines taken",
      tone: "tulsi",
      value: averageAdherence(current),
      previous: previous && averageAdherence(previous),
    },
    {
      label: "Memory recall",
      tone: "neel",
      value: averageRecall(current),
      previous: previous && averageRecall(previous),
    },
    {
      label: "Calls answered",
      tone: "neel",
      value: callsAnsweredPercent(current),
      previous: previous && callsAnsweredPercent(previous),
    },
  ];
  return candidates.flatMap(({ value, ...rest }) => (value === null ? [] : [{ ...rest, value }]));
}

/** The screen's focal element: the dot tracker cycling the three headline numbers. */
export function TrendsHeader({ days, windows, feed, addressAs }: TrendsHeaderProps) {
  const metrics = buildMetrics(windows);

  return (
    <TrendPanel title="At a glance" feed={feed} className="h-full">
      {() =>
        metrics.length === 0 ? (
          <p className="text-ink-soft">
            The medicine, memory and call numbers for {addressAs} will show here after a few calls.
          </p>
        ) : (
          <DotTracker metrics={metrics} previousLabel={previousWindowLabel(days)} />
        )
      }
    </TrendPanel>
  );
}
