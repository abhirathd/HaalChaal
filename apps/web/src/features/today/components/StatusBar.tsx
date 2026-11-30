import type { CallDetail, CallState } from "@haalchaal/contracts";
import type { RefObject } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { TOUR_TARGETS, tourTarget } from "@/lib/tour";
import { CallIsland } from "./CallIsland";

interface StatusBarProps {
  date: string | undefined;
  call: CallState | undefined;
  liveCall: CallDetail | undefined;
  elapsedSeconds: number;
  addressAs: string;
  buttonLabel: string;
  isButtonDisabled: boolean;
  callButtonRef: RefObject<HTMLButtonElement | null>;
  onCallNow: () => void;
  onListenIn: () => void;
}

/** Row one: the date, the call island in the middle, and the call button. */
export function StatusBar(props: StatusBarProps) {
  const { date, call, addressAs, buttonLabel, isButtonDisabled, callButtonRef } = props;
  return (
    <div className="flex flex-col items-center gap-3 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-6">
      <div className="order-2 text-ink-soft md:order-none md:justify-self-start">
        {date ? formatDate(date) : <Skeleton className="h-5 w-40 rounded-control" />}
      </div>
      <div className="order-1 max-w-full md:order-none">
        {call ? (
          <CallIsland
            call={call}
            liveCall={props.liveCall}
            elapsedSeconds={props.elapsedSeconds}
            addressAs={addressAs}
            onListenIn={props.onListenIn}
          />
        ) : (
          <Skeleton className="h-11 w-56 rounded-full" />
        )}
      </div>
      <Button
        ref={callButtonRef}
        onClick={props.onCallNow}
        disabled={isButtonDisabled}
        className="order-3 hidden min-h-11 rounded-control md:order-none md:inline-flex md:justify-self-end"
        {...tourTarget(TOUR_TARGETS.callNow)}
      >
        {buttonLabel}
      </Button>
    </div>
  );
}
