import type { CallSummary } from "@haalchaal/contracts";
import { Link } from "react-router";
import { formatDate, formatDuration, formatTime } from "@/lib/format";
import { indiaDateOf } from "../lib/call-date";
import { callOutcome, callTypeLabel, languageName } from "../lib/call-labels";

interface CallLogRowProps {
  call: CallSummary;
}

/** One call in the log: when, what kind, how it went, and a link to the full call. */
export function CallLogRow({ call }: CallLogRowProps) {
  const outcome = callOutcome(call.status);
  const OutcomeIcon = outcome.icon;

  return (
    <li>
      <Link
        to={call.id}
        className="block min-h-11 space-y-1 rounded-card border border-line bg-paper px-4 py-3 hover:border-neel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="font-semibold">
            {formatDate(indiaDateOf(call.startedAt))}, {formatTime(call.startedAt)}
          </p>
          <p className={`inline-flex items-center gap-1.5 font-semibold ${outcome.tone}`}>
            <OutcomeIcon aria-hidden className="size-4" />
            {outcome.label}
          </p>
        </div>
        <p className="text-sm text-ink-soft">
          {callTypeLabel(call.type)}
          {call.durationSeconds > 0 && `, ${formatDuration(call.durationSeconds)}`}
          {call.languages.length > 0 && `, ${call.languages.map(languageName).join(" and ")}`}
        </p>
        {call.summary && <p>{call.summary}</p>}
      </Link>
    </li>
  );
}
