import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { TOUR_TARGETS, tourTarget } from "@/lib/tour";

interface StatusBarProps {
  date: string | undefined;
  buttonLabel: string;
  isButtonDisabled: boolean;
  onCallNow: () => void;
}

/** Row one: the date and the call button. Nothing here says what state a call is in. */
export function StatusBar({ date, buttonLabel, isButtonDisabled, onCallNow }: StatusBarProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="text-ink-soft">
        {date ? formatDate(date) : <Skeleton className="h-5 w-40 rounded-control" />}
      </div>
      <Button
        onClick={onCallNow}
        disabled={isButtonDisabled}
        className="hidden min-h-11 rounded-control md:inline-flex"
        {...tourTarget(TOUR_TARGETS.callNow)}
      >
        {buttonLabel}
      </Button>
    </div>
  );
}
