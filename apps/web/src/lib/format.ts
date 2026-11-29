const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "Asia/Kolkata",
});

const rupeeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

/** "8:05 am" in India time. */
export const formatTime = (iso: string) => timeFormatter.format(new Date(iso));

/** "Sunday, 29 November" for an ISO calendar date. */
export const formatDate = (isoDate: string) =>
  dateFormatter.format(new Date(`${isoDate}T12:00:00+05:30`));

/** "08:00" clock time to "8:00 am". */
export const formatClock = (clock: string) => formatTime(`2000-01-01T${clock}:00+05:30`);

/** Integer paise to "₹42.50". */
export const formatRupees = (paise: number) => rupeeFormatter.format(paise / 100);

/** 412 seconds to "6 min 52 s". */
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes === 0 ? `${rest} s` : `${minutes} min ${rest} s`;
}

const wholeRupeeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Integer paise to whole rupees for summaries: 4250 to "₹43", 200000 to "₹2,000". */
export const formatWholeRupees = (paise: number) =>
  wholeRupeeFormatter.format(Math.round(paise / 100));
