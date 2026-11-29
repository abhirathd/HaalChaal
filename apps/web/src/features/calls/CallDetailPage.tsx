import { ArrowLeft, Phone } from "lucide-react";
import { Link, useParams } from "react-router";
import { EmptyState } from "@/components/states/EmptyState";
import { LoadError } from "@/components/states/LoadError";
import { Skeleton } from "@/components/ui/skeleton";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiQuery } from "@/lib/api/hooks";
import { formatDate, formatDuration, formatTime } from "@/lib/format";
import { TranscriptView } from "./components/TranscriptView";
import { WaveformPlayer } from "./components/WaveformPlayer";
import { callOutcome, callTypeLabel } from "./lib/call-labels";

const BackToCalls = () => (
  <Link
    to=".."
    relative="path"
    className="inline-flex min-h-11 items-center gap-2 text-neel underline-offset-4 hover:underline"
  >
    <ArrowLeft aria-hidden className="size-4" />
    All calls
  </Link>
);

/** One call: how it went, what was said, the family message and the recording. */
export function CallDetailPage() {
  const parentId = useParentId();
  const { callId = "" } = useParams();
  const call = useApiQuery("calls.get", { params: { callId } });
  const parent = useApiQuery("parents.get", { params: { parentId } });

  if (call.isPending) {
    return (
      <div role="status" aria-busy="true" aria-label="Loading call" className="space-y-4">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-9 w-80 max-w-full" />
        <Skeleton className="h-20 w-full max-w-3xl" />
        <Skeleton className="h-64 w-full max-w-3xl" />
      </div>
    );
  }
  if (call.isError) {
    return (
      <LoadError
        title="This call could not load"
        error={call.error}
        onRetry={() => void call.refetch()}
      />
    );
  }
  if (call.data.parentId !== parentId) {
    return (
      <EmptyState
        icon={Phone}
        title="We could not find that call"
        description="Go back to the list to pick another."
        action={<BackToCalls />}
      />
    );
  }

  const { data } = call;
  const outcome = callOutcome(data.status);
  const OutcomeIcon = outcome.icon;
  const startedOn = data.startedAt.slice(0, 10);

  return (
    <div className="max-w-3xl space-y-8">
      <BackToCalls />
      <header className="space-y-2">
        <h1 className="text-3xl leading-tight font-bold">
          {formatDate(startedOn)}, {formatTime(data.startedAt)}
        </h1>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>{callTypeLabel(data.type)}</span>
          <span className={`inline-flex items-center gap-1.5 font-semibold ${outcome.tone}`}>
            <OutcomeIcon aria-hidden className="size-4" />
            {outcome.label}
          </span>
          {data.durationSeconds > 0 && (
            <span className="text-ink-soft">{formatDuration(data.durationSeconds)}</span>
          )}
        </p>
      </header>
      {data.longSummary && <p className="text-lg leading-relaxed">{data.longSummary}</p>}
      {data.familyMessage && (
        <figure className="space-y-2 border-l-4 border-neel pl-4">
          <blockquote className="font-display text-xl leading-relaxed">
            {data.familyMessage}
          </blockquote>
          <figcaption className="text-sm text-ink-soft">Her message for the family</figcaption>
        </figure>
      )}
      <WaveformPlayer callId={data.id} recordingUrl={data.recordingUrl} />
      <TranscriptView
        transcript={data.transcript}
        personaName={parent.data?.persona.name ?? "Maya"}
        addressAs={parent.data?.addressAs ?? "She"}
      />
    </div>
  );
}
