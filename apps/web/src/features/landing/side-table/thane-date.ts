const THANE_TIME_ZONE = "Asia/Kolkata";

const WEEK_FROM_MONDAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Today's date as a calendar on a wall in Thane shows it. */
export function thaneDateParts(now: Date) {
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { ...options, timeZone: THANE_TIME_ZONE }).format(now);
  return {
    day: format({ day: "numeric" }),
    month: format({ month: "long" }),
    weekday: format({ weekday: "long" }),
  };
}

/** Index of today in a Monday-first week, in Thane: which compartment of the pill box is today. */
export function thaneWeekdayIndex(now: Date): number {
  const weekday = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    timeZone: THANE_TIME_ZONE,
  }).format(now);
  return Math.max(0, WEEK_FROM_MONDAY.indexOf(weekday));
}
