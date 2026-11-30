const indiaCalendarDate = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Kolkata",
});

/** The YYYY-MM-DD calendar date of a timestamp in India time; slicing the UTC string is a day off after 6:30 pm UTC. */
export const indiaDateOf = (iso: string): string => indiaCalendarDate.format(new Date(iso));
