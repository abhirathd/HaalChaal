import { ArrowLeft, Phone } from "lucide-react";
import { Link, useParams } from "react-router";
import { PageGrid } from "@/components/layout/PageGrid";
import { Panel, PanelError, PanelSkeleton } from "@/components/layout/Panel";
import { EmptyState } from "@/components/states/EmptyState";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiQuery } from "@/lib/api/hooks";
import { formatDate, formatDuration, formatTime } from "@/lib/format";
import { CallSidePanels } from "./components/CallSidePanels";
import { TranscriptView } from "./components/TranscriptView";
import { WaveformPlayer } from "./components/WaveformPlayer";
import { callOutcome, callTypeLabel, languageName } from "./lib/call-labels";

const BackToCalls = () => (
  <Link
    to=".."
    relative="path"
    className="inline-flex min-h-11 items-center gap-2 rounded-control text-neel underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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
      <PageGrid>
        <Panel title="This call" className="md:col-span-12">
          <PanelSkeleton lines={4} label="Loading call" />
        </Panel>
      </PageGrid>
    );
  }
  if (call.isError) {
    return (
      <PageGrid>
        <Panel title="This call" className="md:col-span-12">
          <PanelError error={call.error} onRetry={() => void call.refetch()} />
        </Panel>
      </PageGrid>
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
  const hasSidePanels = Boolean(data.longSummary || data.familyMessage);
  // No recording means no player: a disabled player would be the first thing on the page.
  const hasRecording = data.recordingUrl !== null;
  const contentRow = hasRecording ? "md:row-start-3" : "md:row-start-2";

  return (
    <PageGrid>
      <header className="space-y-2 md:col-span-12">
        <BackToCalls />
        <h1 className="text-[1.6rem] leading-tight font-bold md:text-[2rem]">
          {formatDate(data.startedAt.slice(0, 10))}, {formatTime(data.startedAt)}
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
          {data.languages.length > 0 && (
            <span className="text-ink-soft">{data.languages.map(languageName).join(" and ")}</span>
          )}
          {!hasRecording && <span className="text-ink-soft">No recording for this call</span>}
        </p>
      </header>
      {hasRecording && (
        <div className="md:col-span-12">
          <WaveformPlayer callId={data.id} recordingUrl={data.recordingUrl} />
        </div>
      )}
      {hasSidePanels && (
        <div className={`min-w-0 md:col-span-4 md:col-start-9 ${contentRow}`}>
          <CallSidePanels longSummary={data.longSummary} familyMessage={data.familyMessage} />
        </div>
      )}
      <div
        className={
          hasSidePanels
            ? `min-w-0 md:col-span-8 md:col-start-1 ${contentRow}`
            : "min-w-0 md:col-span-12"
        }
      >
        <TranscriptView
          transcript={data.transcript}
          personaName={parent.data?.persona.name ?? "Maya"}
          addressAs={parent.data?.addressAs ?? "She"}
        />
      </div>
    </PageGrid>
  );
}
