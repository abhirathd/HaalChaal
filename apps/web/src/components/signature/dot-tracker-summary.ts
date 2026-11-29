interface DayStatusCounts {
  fine: number;
  attention: number;
  urgent: number;
  none: number;
}

/** "Medicines taken: 78 percent, up from 65 percent last month". */
export function summarisePercent(
  label: string,
  value: number,
  previous: number | null,
  previousLabel: string,
): string {
  const current = Math.round(value);
  const base = `${label}: ${current} percent`;
  if (previous === null) return base;
  const before = Math.round(previous);
  if (before === current) return `${base}, same as ${previousLabel}`;
  const direction = current > before ? "up" : "down";
  return `${base}, ${direction} from ${before} percent ${previousLabel}`;
}

/** "Medicines, last 30 days: 26 fine, 2 missed, 2 no call". Empty groups are left out. */
export function summariseDays(label: string, counts: DayStatusCounts): string {
  const parts = [
    counts.fine > 0 ? `${counts.fine} fine` : null,
    counts.attention > 0 ? `${counts.attention} not clear` : null,
    counts.urgent > 0 ? `${counts.urgent} missed` : null,
    counts.none > 0 ? `${counts.none} no call` : null,
  ].filter((part) => part !== null);
  return parts.length === 0 ? `${label}: no days yet` : `${label}: ${parts.join(", ")}`;
}

/** Counts days by status for `summariseDays`. */
export function countDayStatuses(days: { status: keyof DayStatusCounts }[]): DayStatusCounts {
  const counts: DayStatusCounts = { fine: 0, attention: 0, urgent: 0, none: 0 };
  for (const day of days) counts[day.status] += 1;
  return counts;
}
