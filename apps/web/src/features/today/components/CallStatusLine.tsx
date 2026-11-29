import type { CallState } from "@haalchaal/contracts";
import { formatDuration, formatTime } from "@/lib/format";

interface CallStatusLineProps {
  call: CallState;
  aiName: string;
  addressAs: string;
}

/** One plain sentence about today's call and the next one. */
export function CallStatusLine({ call, aiName, addressAs }: CallStatusLineProps) {
  const next = call.nextCallAt ? ` Next call at ${formatTime(call.nextCallAt)}.` : "";
  const lastCall = call.lastCallAt ? ` at ${formatTime(call.lastCallAt)}` : "";
  const duration =
    call.durationSeconds === null ? "" : ` for ${formatDuration(call.durationSeconds)}`;

  switch (call.status) {
    case "done":
      return (
        <p className="text-ink-soft">
          {aiName} spoke with {addressAs}
          {lastCall}
          {duration}.{next}
        </p>
      );
    case "in_progress":
      return (
        <p className="font-medium text-tulsi">
          {aiName} is on a call with {addressAs} right now.
        </p>
      );
    case "missed":
      return (
        <p className="font-medium text-sindoor">
          {addressAs} did not pick up today's call.{next}
        </p>
      );
    case "scheduled":
      return <p className="text-ink-soft">No call yet today.{next}</p>;
  }
}
