import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DotDay, DotTrackerDaysProps } from "./DotTracker";
import { countDayStatuses, summariseDays } from "./dot-tracker-summary";

const DAY_TONE_CLASS: Record<DotDay["status"], string> = {
  fine: "bg-tulsi",
  attention: "bg-haldi",
  urgent: "bg-transparent ring-2 ring-sindoor ring-inset",
  none: "bg-line",
};

/** One dot per day, coloured by how the day went, with the date and a note on hover. */
export function DotTrackerDays({ days, label, className }: DotTrackerDaysProps) {
  const summary = summariseDays(label, countDayStatuses(days));
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <p className="text-lg text-ink">{label}</p>
      <TooltipProvider>
        <div role="img" aria-label={summary} className="flex flex-wrap gap-1.5 sm:gap-2">
          {days.map((day) => (
            <Tooltip key={day.date}>
              <TooltipTrigger asChild>
                <span
                  className={cn("size-3 rounded-full sm:size-3.5", DAY_TONE_CLASS[day.status])}
                />
              </TooltipTrigger>
              <TooltipContent>
                {formatDate(day.date)}. {day.note}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>
    </div>
  );
}
