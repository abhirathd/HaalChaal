import type { DotDay } from "@/components/signature/DotTracker";
import type { TrendPoint } from "@haalchaal/contracts";

export type TrendMetric = "mood" | "recall" | "adherence";

type DayStatus = DotDay["status"];

function moodStatus(mood: number): DayStatus {
  if (mood >= 3) return "fine";
  return mood === 2 ? "attention" : "urgent";
}

function recallStatus(percent: number): DayStatus {
  if (percent >= 70) return "fine";
  return percent >= 50 ? "attention" : "urgent";
}

function adherenceStatus(percent: number): DayStatus {
  if (percent >= 100) return "fine";
  return percent > 0 ? "attention" : "urgent";
}

/** The value of a metric on a day; null when the topic did not come up or the call was missed. */
export function metricValue(point: TrendPoint, metric: TrendMetric): number | null {
  if (!point.callAnswered) return null;
  if (metric === "mood") return point.mood;
  if (metric === "recall") return point.recallPercent;
  return point.adherencePercent;
}

/** One day's dot for a metric. A missed call is "none" whatever the other fields say. */
export function toDotDay(point: TrendPoint, metric: TrendMetric): DotDay {
  const value = metricValue(point, metric);
  if (!point.callAnswered) return { date: point.date, status: "none", note: "No call that day" };
  if (value === null) return { date: point.date, status: "none", note: "Not recorded that day" };
  if (metric === "mood") {
    return { date: point.date, status: moodStatus(value), note: `Mood ${value} of 5` };
  }
  if (metric === "recall") {
    return { date: point.date, status: recallStatus(value), note: `Memory recall ${value}%` };
  }
  return { date: point.date, status: adherenceStatus(value), note: `Medicines taken ${value}%` };
}
