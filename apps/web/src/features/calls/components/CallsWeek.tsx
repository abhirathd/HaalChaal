import type { CallSummary } from "@haalchaal/contracts";
import { CheckCircle2Icon, PhoneCallIcon, PhoneMissedIcon } from "lucide-react";
import { useMemo } from "react";
import { Panel } from "@/components/layout/Panel";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { weekOfCalls, type CallDay } from "../lib/call-week";

const OUTCOME = {
  answered: { icon: CheckCircle2Icon, tone: "text-tulsi" },
  missed: { icon: PhoneMissedIcon, tone: "text-sindoor" },
  calling: { icon: PhoneCallIcon, tone: "text-neel" },
  none: { icon: null, tone: "text-ink-soft" },
} as const;

function dayLine(day: CallDay): string {
  if (day.outcome === "answered" && day.answeredAt) return `Answered ${formatTime(day.answeredAt)}`;
  if (day.outcome === "missed") return "No answer";
  if (day.outcome === "calling") return "Calling now";
  return "No call";
}

/** The last seven days, one cell each, saying in words whether she answered. Read-only. */
export function CallsWeek({ calls }: { calls: CallSummary[] }) {
  const days = useMemo(() => weekOfCalls(calls, new Date()), [calls]);

  return (
    <Panel title="This week">
      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-7">
        {days.map((day) => {
          const { icon: Icon, tone } = OUTCOME[day.outcome];
          return (
            <li key={day.date} className="rounded-[14px] border border-line bg-paper p-3">
              <p className="text-sm text-ink-soft">{day.label}</p>
              <p className={cn("mt-1 flex items-center gap-1.5 font-medium", tone)}>
                {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
                {dayLine(day)}
              </p>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
