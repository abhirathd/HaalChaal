import { useRef, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { LoadError } from "@/components/states/LoadError";
import { DayBoard } from "@/components/signature/DayBoard";
import { Button } from "@/components/ui/button";
import { useParentId } from "@/hooks/use-parent-id";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation, useApiQuery } from "@/lib/api/hooks";
import { formatDate } from "@/lib/format";
import { TOUR_TARGETS, tourTarget } from "@/lib/tour";
import { CallStatusLine } from "./components/CallStatusLine";
import { LiveCallSheet } from "./components/LiveCallSheet";
import { MoodNote } from "./components/MoodNote";
import { SymptomSentences } from "./components/SymptomSentences";
import { TodayHeadline } from "./components/TodayHeadline";
import { TodaySkeleton } from "./components/TodaySkeleton";
import { useLiveCall } from "./use-live-call";

/** Today: how the day is going, with the board of doses and meals and a way to call now. */
export function TodayPage() {
  const parentId = useParentId();
  const request = { params: { parentId } };
  const today = useApiQuery("today.get", request);
  const parent = useApiQuery("parents.get", request);
  const callNowButton = useRef<HTMLButtonElement>(null);
  const [activeCallId, setActiveCallId] = useState<string | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const liveCall = useLiveCall(activeCallId);
  const isActiveCallFinished = liveCall.isFinished;
  const startCall = useApiMutation("calls.start", {
    onSuccess: ({ callId }) => {
      setActiveCallId(callId);
      setIsSheetOpen(true);
    },
    onError: (error) => toast.error(describeApiError(error)),
  });

  if (today.isPending) return <TodaySkeleton />;
  if (today.isError) {
    return (
      <LoadError
        title="Today could not load"
        error={today.error}
        onRetry={() => void today.refetch()}
      />
    );
  }

  const snapshot = today.data;
  const addressAs = parent.data?.addressAs ?? "your parent";
  const aiName = parent.data?.persona.name ?? "Your helper";
  const isFollowingCall = activeCallId !== null && !isActiveCallFinished;
  const isCallInProgress = snapshot.call.status === "in_progress" && !isFollowingCall;

  const closeSheet = () => {
    setIsSheetOpen(false);
    if (isActiveCallFinished) setActiveCallId(null);
  };
  const handleCallNow = () => {
    if (isFollowingCall) setIsSheetOpen(true);
    else startCall.mutate(request);
  };
  const buttonLabel = isFollowingCall
    ? "Show the live call"
    : startCall.isPending
      ? "Starting the call"
      : `Call ${addressAs} now`;

  return (
    <article className="space-y-10">
      <header className="space-y-4">
        <p className="text-ink-soft">{formatDate(snapshot.date)}</p>
        <TodayHeadline headline={snapshot.headline} />
        <CallStatusLine call={snapshot.call} aiName={aiName} addressAs={addressAs} />
        <Button
          ref={callNowButton}
          onClick={handleCallNow}
          disabled={startCall.isPending || isCallInProgress}
          className="min-h-11"
          {...tourTarget(TOUR_TARGETS.callNow)}
        >
          {buttonLabel}
        </Button>
      </header>

      <div {...tourTarget(TOUR_TARGETS.dayBoard)}>
        <DayBoard
          medicines={snapshot.medicines}
          meals={snapshot.meals}
          aiName={aiName}
          addressAs={addressAs}
        />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <MoodNote
          mood={snapshot.mood}
          familyMessage={snapshot.familyMessage}
          addressAs={addressAs}
          aiName={aiName}
        />
        <div className="space-y-6">
          <SymptomSentences symptoms={snapshot.symptoms} addressAs={addressAs} />
          {snapshot.openAlertCount > 0 && (
            <p>
              <Link
                to="../alerts"
                relative="path"
                className="inline-flex min-h-11 items-center font-medium text-neel underline underline-offset-4"
              >
                {snapshot.openAlertCount === 1
                  ? "1 alert needs a look"
                  : `${snapshot.openAlertCount} alerts need a look`}
              </Link>
            </p>
          )}
        </div>
      </div>

      <LiveCallSheet
        isOpen={isSheetOpen}
        callId={activeCallId}
        live={liveCall}
        aiName={aiName}
        addressAs={addressAs}
        onClose={closeSheet}
        returnFocusTo={callNowButton}
      />
    </article>
  );
}
