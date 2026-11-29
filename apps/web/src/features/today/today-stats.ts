import type { OrderList, TodaySnapshot, TrendPoint } from "@haalchaal/contracts";
import { formatClock, formatDate, formatWholeRupees } from "@/lib/format";

/**
 * One cell of the stat strip, written in words. Trend values use the same unit as `value`,
 * and `domain` fixes the sparkline's scale so a small change never looks like a cliff.
 */
export interface TodayStat {
  label: string;
  value: number;
  format: (value: number) => string;
  /** The plain line under the number: "Next dose 8:00 pm", "₹318 last week". */
  detail: string;
  trend: number[];
  trendLabels: string[];
  domain: [number, number];
  /** tulsi only when all is well, haldi for a dip, sindoor only for a miss today. */
  tone: "tulsi" | "haldi" | "sindoor" | "neel" | "ink";
}

const dayLabel = (point: TrendPoint) => formatDate(point.date).replace(/^\w+, /, "");

/** Doses taken today out of today's doses, with the next dose still due. */
export function medicinesStat(snapshot: TodaySnapshot, points: TrendPoint[]): TodayStat {
  const doses = snapshot.medicines;
  const total = doses.length;
  const taken = doses.filter((dose) => dose.status === "taken").length;
  const nextDue = doses.find((dose) => dose.status === "pending");
  const lastSix = points.slice(-7, -1);
  const tone = doses.some((dose) => dose.status === "not_taken")
    ? "sindoor"
    : doses.some((dose) => dose.status === "unclear")
      ? "haldi"
      : "tulsi";
  return {
    label: "Medicines today",
    value: taken,
    format: (value) => `${Math.round(value)} of ${total} taken`,
    detail: nextDue
      ? `Next dose ${formatClock(nextDue.dueAt)}`
      : total === 0
        ? "No medicines set up"
        : "All of today's doses are done",
    trend: [
      ...lastSix.map((point) => Math.round(((point.adherencePercent ?? 0) / 100) * total)),
      taken,
    ],
    trendLabels: [...lastSix.map(dayLabel), "Today"],
    domain: [0, Math.max(1, total)],
    tone,
  };
}

/** Calls answered in the last 30 days, and how many were missed this week and the week before. */
export function callsStat(points: TrendPoint[]): TodayStat {
  const windowDays = Math.min(30, points.length);
  const answeredIn = (slice: TrendPoint[]) => slice.filter((point) => point.callAnswered).length;
  const missedIn = (slice: TrendPoint[]) => slice.length - answeredIn(slice);
  const ends = Array.from(
    { length: Math.min(14, points.length) },
    (_unused, index) => points.length - Math.min(14, points.length) + index + 1,
  );
  const missedThisWeek = missedIn(points.slice(-7));
  const missedWeekBefore = missedIn(points.slice(-14, -7));
  const missedToday = points.at(-1)?.callAnswered === false;
  return {
    label: "Calls answered",
    value: answeredIn(points.slice(-windowDays)),
    format: (value) => `${Math.round(value)} of ${windowDays} answered`,
    detail:
      windowDays === 0
        ? "No calls yet"
        : `${missedThisWeek} missed this week, ${missedWeekBefore} the week before`,
    trend: ends.map((end) => answeredIn(points.slice(Math.max(0, end - windowDays), end))),
    trendLabels: ends.map((end) => {
      const point = points[end - 1];
      return point ? dayLabel(point) : "";
    }),
    domain: [0, Math.max(1, windowDays)],
    tone: missedToday ? "sindoor" : missedThisWeek > 0 ? "haldi" : "tulsi",
  };
}

/** Spend this week against the limit, with last week's spend for comparison. */
export function spendStat({ weeklySpend }: OrderList): TodayStat {
  const isOverLimit = weeklySpend.spentPaise > weeklySpend.limitPaise;
  return {
    label: "Spent this week",
    value: weeklySpend.spentPaise,
    format: (value) =>
      `${formatWholeRupees(value)} of ${formatWholeRupees(weeklySpend.limitPaise)}`,
    detail: `${formatWholeRupees(weeklySpend.lastWeekPaise)} last week`,
    trend: [weeklySpend.lastWeekPaise, weeklySpend.spentPaise],
    trendLabels: ["Last week", "This week"],
    domain: [
      0,
      Math.max(weeklySpend.limitPaise, weeklySpend.spentPaise, weeklySpend.lastWeekPaise),
    ],
    tone: isOverLimit ? "haldi" : "ink",
  };
}
