import type { Parent, TrendPoint } from "@haalchaal/contracts";
import { DotTracker, type DotDay } from "@/components/signature/DotTracker";
import { AvatarStack } from "@/components/ui/avatar-stack";
import { formatDate } from "@/lib/format";
import { PanelError, PanelSkeleton, TodayPanel } from "./TodayPanel";

const shortDay = (isoDate: string) => formatDate(isoDate).split(", ").at(-1) ?? isoDate;

/** "27 answered, 3 missed (4 Nov, 15 Nov, 28 Nov)": the dots in words, so colour is not the only signal. */
function summarise(days: DotDay[]): string {
  const missed = days.filter((day) => day.status === "urgent");
  const answered = days.length - missed.length;
  if (missed.length === 0) return `All ${answered} calls answered`;
  return `${answered} answered, ${missed.length} missed (${missed.map((day) => shortDay(day.date)).join(", ")})`;
}

const joinNames = (names: string[]) =>
  names.length <= 1
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`;

const toDay = (point: TrendPoint): DotDay => ({
  date: point.date,
  status: point.callAnswered ? "fine" : "urgent",
  note: point.callAnswered ? "Answered" : "Missed",
});

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

interface CallsThisMonthProps {
  points: TrendPoint[] | undefined;
  parent: Parent | undefined;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

/** One dot per day for the last 30 days, and who gets a call when something is urgent. */
export function CallsThisMonth({ points, parent, isError, error, onRetry }: CallsThisMonthProps) {
  const days = (points ?? []).slice(-30).map(toDay);
  const alerted = parent
    ? [
        { id: "admin", name: parent.admin.name },
        ...parent.emergencyContacts
          .filter((contact) => contact.notifyOnUrgent)
          .map((contact) => ({ id: contact.phone, name: contact.name })),
      ]
    : [];

  return (
    <TodayPanel title="Calls this month">
      {isError ? (
        <PanelError error={error} onRetry={onRetry} />
      ) : !points ? (
        <PanelSkeleton label="Loading calls this month" lines={2} />
      ) : (
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          {days.length === 0 ? (
            <p className="text-ink-soft">Each day's call will show here as a dot.</p>
          ) : (
            <DotTracker mode="days" days={days} label={summarise(days)} />
          )}
          {alerted.length > 0 && (
            <div className="space-y-2">
              <p className="max-w-64 text-sm text-ink-soft">
                {joinNames(alerted.map((person) => person.name))}{" "}
                {alerted.length === 1 ? "gets" : "get"} a call if something is urgent.
              </p>
              <AvatarStack
                avatars={alerted.map((person) => ({
                  id: person.id,
                  name: person.name,
                  alt: person.name,
                  fallback: initials(person.name),
                }))}
                size="lg"
                overlap="sm"
                max={4}
                showTooltip
              />
            </div>
          )}
        </div>
      )}
    </TodayPanel>
  );
}
