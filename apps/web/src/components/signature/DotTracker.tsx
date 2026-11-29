/** Palette tone for filled dots. Empty dots are always `line`. */
export type DotTone = "neel" | "tulsi" | "haldi" | "sindoor";

export interface DotMetric {
  /** "Medicines taken", "Memory recall", "Calls answered". */
  label: string;
  /** This period, as a percentage from 0 to 100. */
  value: number;
  /** Same metric for the previous period, 0 to 100; null when there is no history yet. */
  previous: number | null;
  /** Defaults to neel. */
  tone?: DotTone;
}

/** One day in days mode. fine = tulsi, attention = haldi, urgent = sindoor, none = line. */
export interface DotDay {
  /** ISO calendar date, e.g. "2026-11-29". */
  date: string;
  status: "fine" | "attention" | "urgent" | "none";
  /** Tooltip text after the date: "Both tablets taken", "No call". */
  note: string;
}

interface DotTrackerBase {
  className?: string;
}

/** 10x10 percentage grid that cycles through `metrics` every 4.5 s until the reader picks one. */
export interface DotTrackerPercentProps extends DotTrackerBase {
  mode?: "percent";
  metrics: DotMetric[];
  /** Controlled selection. Once set by the reader, cycling stops. */
  selectedIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Compared-with wording: "last month" gives "vs 65% last month". */
  previousLabel?: string;
}

/** One dot per day for a 30 or 90 day window, with a date tooltip on each dot. */
export interface DotTrackerDaysProps extends DotTrackerBase {
  mode: "days";
  days: DotDay[];
  /** What the dots show: "Medicines, last 30 days". Also used for the aria-label. */
  label: string;
}

export type DotTrackerProps = DotTrackerPercentProps | DotTrackerDaysProps;

/**
 * Dot-matrix tracker for Trends. Placeholder: the S1 agent builds the ripple fill,
 * slot-machine digits, metric cycling and days mode against these props.
 */
export function DotTracker(props: DotTrackerProps) {
  if (props.mode === "days") {
    return (
      <p role="img" aria-label={props.label} className={props.className}>
        {props.label}: {props.days.length} days
      </p>
    );
  }
  const metric = props.metrics[props.selectedIndex ?? 0];
  if (!metric) return null;
  return (
    <p role="img" aria-label={`${metric.label}: ${metric.value}%`} className={props.className}>
      {metric.value}% {metric.label}
    </p>
  );
}
