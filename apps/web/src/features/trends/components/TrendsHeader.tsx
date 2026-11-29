import { DotTracker, type DotMetric } from "@/components/signature/DotTracker";
import { Tabs, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import {
  averageAdherence,
  averageRecall,
  callsAnsweredPercent,
  previousWindowLabel,
  windowOptions,
  type TrendWindows,
  type WindowDays,
} from "../trend-windows";

interface TrendsHeaderProps {
  days: WindowDays;
  onDaysChange: (days: WindowDays) => void;
  windows: TrendWindows;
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

function isWindowDays(value: string): value is `${WindowDays}` {
  return windowOptions.some((option) => String(option.days) === value);
}

/** The screen's focal element: window tabs and the dot tracker cycling the three headline numbers. */
export function TrendsHeader({ days, onDaysChange, windows }: TrendsHeaderProps) {
  const metrics = buildMetrics(windows);

  return (
    <div className="space-y-6">
      <Tabs
        value={String(days)}
        onValueChange={(value) => {
          if (isWindowDays(value)) onDaysChange(Number(value) as WindowDays);
        }}
      >
        <TabsList aria-label="Time window" className="h-10 w-full max-w-md">
          {windowOptions.map((option) => (
            <TabsTrigger key={option.days} value={String(option.days)}>
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {metrics.length > 0 && (
        <DotTracker metrics={metrics} previousLabel={previousWindowLabel(days)} />
      )}
    </div>
  );
}
