import { useEffect, useState, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { describeApiError } from "@/lib/api/error-message";
import { formatDuration } from "@/lib/format";
import type { useLiveCall } from "../use-live-call";
import { AudioLevelBars } from "./AudioLevelBars";
import { endedMessage, stageLabel } from "./call-progress";
import { LiveTranscript } from "./LiveTranscript";

const WIDE_SCREEN = "(min-width: 768px)";

function useIsWideScreen(): boolean {
  const [isWide, setIsWide] = useState(() => window.matchMedia(WIDE_SCREEN).matches);
  useEffect(() => {
    const query = window.matchMedia(WIDE_SCREEN);
    const update = () => setIsWide(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return isWide;
}

interface LiveCallSheetProps {
  isOpen: boolean;
  /** The call being followed, or null before one has started. */
  callId: string | null;
  live: ReturnType<typeof useLiveCall>;
  aiName: string;
  addressAs: string;
  onClose: () => void;
  /** Where focus goes when the sheet closes. */
  returnFocusTo: RefObject<HTMLElement | null>;
}

/** The live call: stage, time on the call, who is speaking, and the transcript as it grows. */
export function LiveCallSheet({
  isOpen,
  callId,
  live,
  aiName,
  addressAs,
  onClose,
  returnFocusTo,
}: LiveCallSheetProps) {
  const isWide = useIsWideScreen();
  const { call, isFinished, elapsedSeconds } = live;
  const detail = call.data;
  const status = detail?.status ?? "queued";
  const isLive = status === "in_progress";
  const transcript = detail?.transcript ?? (detail ? null : []);
  const lastTurn = transcript?.at(-1);
  const shownSeconds = isFinished && detail ? detail.durationSeconds : elapsedSeconds;

  return (
    <Sheet open={isOpen} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        side={isWide ? "right" : "bottom"}
        className="gap-5 p-5 max-md:max-h-[90dvh] max-md:rounded-t-xl sm:max-w-md"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocusTo.current?.focus();
        }}
      >
        <SheetHeader className="p-0">
          <SheetTitle className="font-display text-xl">
            {aiName} is calling {addressAs}
          </SheetTitle>
          <SheetDescription>
            <span aria-live="polite">{stageLabel(status)}</span>
            {" - "}
            {formatDuration(shownSeconds)}
          </SheetDescription>
        </SheetHeader>

        {callId !== null && (
          <AudioLevelBars
            callId={callId}
            isLive={isLive}
            currentSpeaker={lastTurn?.speaker ?? "assistant"}
            aiName={aiName}
            addressAs={addressAs}
          />
        )}

        {call.isError && !detail ? (
          <p role="alert" className="text-sindoor">
            {describeApiError(call.error)}
          </p>
        ) : (
          <LiveTranscript
            transcript={transcript}
            aiName={aiName}
            addressAs={addressAs}
            isEnded={isFinished}
          />
        )}

        {isFinished && detail && (
          <SheetFooter className="p-0">
            <p role="status" className="font-medium">
              {endedMessage(detail.status, aiName, addressAs, detail.durationSeconds)}
            </p>
            <Button onClick={onClose} className="min-h-11">
              Close
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
