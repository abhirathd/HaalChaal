import type { TrendPoint } from "@haalchaal/contracts";
import { metricValue } from "./day-status";

export type WindowDays = 7 | 30 | 90;

export const windowOptions: { days: WindowDays; label: string }[] = [
  { days: 7, label: "Last 7 days" },
  { days: 30, label: "Last 30 days" },
  { days: 90, label: "Last 90 days" },
];

export interface TrendWindows {
  current: TrendPoint[];
  /** The same number of days just before `current`; null for 90 days or when there is no history. */
  previous: TrendPoint[] | null;
}

/** Splits oldest-first points into the chosen window and the window before it. */
export function splitWindows(points: TrendPoint[], days: WindowDays): TrendWindows {
  const current = points.slice(-days);
  if (days === 90) return { current, previous: null };
  const earlier = points.slice(0, Math.max(0, points.length - days)).slice(-days);
  return { current, previous: earlier.length > 0 ? earlier : null };
}

/** "last week" or "last month" for the window being compared with; undefined for 90 days. */
export function previousWindowLabel(days: WindowDays): string | undefined {
  if (days === 7) return "last week";
  if (days === 30) return "last month";
  return undefined;
}

function averageOf(values: (number | null)[]): number | null {
  const present = values.filter((value): value is number => value !== null);
  if (present.length === 0) return null;
  return Math.round(present.reduce((sum, value) => sum + value, 0) / present.length);
}

/** Average share of medicines taken, over days with a call; null when none. */
export const averageAdherence = (points: TrendPoint[]) =>
  averageOf(points.map((point) => metricValue(point, "adherence")));

/** Average memory recall, over days with a call; null when none. */
export const averageRecall = (points: TrendPoint[]) =>
  averageOf(points.map((point) => metricValue(point, "recall")));

/** Share of days in the window where the call was answered; null when the window is empty. */
export function callsAnsweredPercent(points: TrendPoint[]): number | null {
  if (points.length === 0) return null;
  const answered = points.filter((point) => point.callAnswered).length;
  return Math.round((answered / points.length) * 100);
}
