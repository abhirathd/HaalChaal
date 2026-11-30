import { StatCard } from "@/components/ui/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { TodayStat } from "../today-stats";
import { PanelError } from "@/components/layout/Panel";

const TONE_COLOR: Record<TodayStat["tone"], string> = {
  tulsi: "var(--tulsi)",
  haldi: "var(--haldi)",
  sindoor: "var(--sindoor)",
  neel: "var(--neel)",
  ink: "var(--ink)",
};

/** A query behind one cell that failed, with its retry. */
export interface CellFailure {
  error: unknown;
  onRetry: () => void;
}

interface StatCellProps {
  stat: TodayStat | null;
  failure: CellFailure | null;
  label: string;
}

/** One cell of the strip: the stat, its own error with a retry, or a skeleton of the same size. */
function StatCell({ stat, failure, label }: StatCellProps) {
  return (
    <div className="min-w-[16rem] shrink-0 snap-start py-1 md:min-w-0 md:shrink">
      {failure ? (
        <div className="space-y-2 px-4 pt-4 pb-4">
          <p className="text-sm text-ink-soft">{label}</p>
          <PanelError error={failure.error} onRetry={failure.onRetry} />
        </div>
      ) : stat ? (
        <StatCard
          label={stat.label}
          value={stat.value}
          trend={stat.trend}
          trendLabels={stat.trendLabels}
          format={stat.format}
          period={stat.detail}
          domain={stat.domain}
          showDelta={false}
          color={TONE_COLOR[stat.tone]}
          animated={false}
          className="rounded-none! bg-transparent! shadow-none! ring-0!"
        />
      ) : (
        <div
          role="status"
          aria-busy="true"
          aria-label={`Loading ${label}`}
          className="space-y-3 px-4 pt-4"
        >
          <Skeleton className="h-4 w-28 rounded-control" />
          <Skeleton className="h-8 w-36 rounded-control" />
          <Skeleton className="h-12 w-full rounded-control" />
        </div>
      )}
    </div>
  );
}

interface StatStripProps {
  medicines: TodayStat | null;
  calls: TodayStat | null;
  spend: TodayStat | null;
  failures: { medicines: CellFailure | null; calls: CellFailure | null; spend: CellFailure | null };
}

/** Three numbers in one panel with dividers: medicines today, calls answered, spend this week. */
export function StatStrip({ medicines, calls, spend, failures }: StatStripProps) {
  return (
    <section
      aria-label="Today in numbers"
      className="flex snap-x snap-mandatory [scrollbar-width:none] divide-x divide-line overflow-x-auto rounded-panel border border-line bg-paper md:grid md:grid-cols-3 md:overflow-visible [&::-webkit-scrollbar]:hidden"
    >
      <StatCell stat={medicines} failure={failures.medicines} label="Medicines today" />
      <StatCell stat={calls} failure={failures.calls} label="Calls answered" />
      <StatCell stat={spend} failure={failures.spend} label="Spent this week" />
    </section>
  );
}
