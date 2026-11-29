import type { CallState } from "@haalchaal/contracts";
import { formatDuration, formatTime } from "@/lib/format";

/** One plain sentence about today's call and the next one. */
export function CallStatusLine({ call, aiName }: { call: CallState; aiName: string }) {
  const next = call.nextCallAt ? ` Next call at ${formatTime(call.nextCallAt)}.` : "";

  switch (call.status) {
    case "done":
      return (
        <p className="text-ink-soft">
          {aiName} spoke with her at {call.lastCallAt ? formatTime(call.lastCallAt) : "—"}
          {call.durationSeconds !== null && ` for ${formatDuration(call.durationSeconds)}`}.{next}
        </p>
      );
    case "in_progress":
      return <p className="font-medium text-tulsi">{aiName} is on a call with her right now.</p>;
    case "missed":
      return <p className="font-medium text-sindoor">She did not pick up today's call.{next}</p>;
    case "scheduled":
      return <p className="text-ink-soft">No call yet today.{next}</p>;
  }
}
