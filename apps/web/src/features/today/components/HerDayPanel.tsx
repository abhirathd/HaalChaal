import { MessageCircleIcon } from "lucide-react";
import { Link } from "react-router";
import { InteractiveTimeline, type TimelineItem } from "@/components/ui/interactive-timeline";
import { TOUR_TARGETS, tourTarget } from "@/lib/tour";
import type { HerDayEntry } from "../her-day";
import { PanelError, PanelSkeleton, TodayPanel } from "./TodayPanel";

function toTimelineItem(entry: HerDayEntry): TimelineItem {
  return {
    id: entry.id,
    title: entry.title,
    timestamp: entry.time,
    status: entry.isDone ? "completed" : "pending",
    tone: entry.tone,
    // Something she said is not a task to tick off, so it gets a speech mark, not a check.
    icon:
      entry.kind === "symptom" ? <MessageCircleIcon aria-hidden className="size-4" /> : undefined,
    chip: entry.chip,
    description: entry.description,
    action: entry.callId ? (
      <Link
        to={`../calls/${entry.callId}`}
        relative="path"
        className="inline-flex min-h-11 items-center text-sm font-medium text-neel underline underline-offset-4"
      >
        Read the transcript
      </Link>
    ) : undefined,
  };
}

interface HerDayPanelProps {
  entries: HerDayEntry[] | undefined;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

/** Her day as one timeline: medicines, the call, food, what she said, and what is still due. */
export function HerDayPanel({ entries, isError, error, onRetry }: HerDayPanelProps) {
  return (
    <div {...tourTarget(TOUR_TARGETS.dayBoard)} className="h-full">
      <TodayPanel title="Her day" className="h-full">
        {isError ? (
          <PanelError error={error} onRetry={onRetry} />
        ) : !entries ? (
          <PanelSkeleton label="Loading her day" lines={6} />
        ) : entries.length === 0 ? (
          <p className="text-ink-soft">Nothing yet today. Her day fills in after the first call.</p>
        ) : (
          <InteractiveTimeline
            items={entries.map(toTimelineItem)}
            compact
            className="rounded-none border-0 bg-transparent p-0"
          />
        )}
      </TodayPanel>
    </div>
  );
}
