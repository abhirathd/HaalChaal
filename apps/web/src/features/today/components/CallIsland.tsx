import type { CallDetail, CallState } from "@haalchaal/contracts";
import { motion, useReducedMotion } from "motion/react";
import { DynamicIslandStatus } from "@/components/ui/dynamic-island";
import { formatDuration, formatTime } from "@/lib/format";
import { isCallFinished } from "./call-progress";

interface CallIslandProps {
  /** Today's call line from today.get. */
  call: CallState;
  /** The call started with Call now, while it is being followed. */
  liveCall: CallDetail | undefined;
  elapsedSeconds: number;
  addressAs: string;
  onListenIn: () => void;
}

type IslandState = "idle" | "missed" | "calling" | "live" | "done";

function islandState(call: CallState, liveCall: CallDetail | undefined): IslandState {
  if (liveCall && !isCallFinished(liveCall.status)) {
    return liveCall.status === "in_progress" ? "live" : "calling";
  }
  if (call.status === "in_progress") return "live";
  if (call.status === "done") return "done";
  if (call.status === "missed") return "missed";
  return "idle";
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Four bars that move only while a call is live, and never under reduced motion. */
function MiniWaveform() {
  const reduceMotion = useReducedMotion();
  return (
    <span aria-hidden className="flex h-4 items-center gap-0.5">
      {[0, 1, 2, 3].map((bar) => (
        <motion.span
          key={bar}
          className="h-full w-0.5 origin-center rounded-full bg-tulsi-soft"
          initial={{ scaleY: 0.5 }}
          animate={reduceMotion ? { scaleY: 0.7 } : { scaleY: [0.35, 1, 0.55, 0.9, 0.35] }}
          transition={{ duration: 1 + bar * 0.17, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}

/** The live call status in the middle of the status bar: idle, calling, live or done. */
export function CallIsland({
  call,
  liveCall,
  elapsedSeconds,
  addressAs,
  onListenIn,
}: CallIslandProps) {
  const state = islandState(call, liveCall);
  const next = call.nextCallAt ? `Next call ${formatTime(call.nextCallAt)}` : "No call scheduled";
  // Read out only when the state changes, never the call timer ticking each second.
  const announcement = {
    idle: next,
    missed: `She did not pick up. ${next}`,
    calling: `Calling ${addressAs}`,
    live: `On the call with ${addressAs}`,
    done: "Today's call has ended",
  }[state];

  return (
    <DynamicIslandStatus stateKey={state} announcement={announcement}>
      {state === "idle" && <span className="text-sm font-medium whitespace-nowrap">{next}</span>}
      {state === "missed" && (
        <>
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-sindoor" />
          <span className="text-sm font-medium whitespace-nowrap">She did not pick up. {next}</span>
        </>
      )}
      {state === "calling" && (
        <>
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full bg-tulsi motion-safe:animate-pulse"
          />
          <span className="text-sm font-medium whitespace-nowrap">Calling {addressAs}…</span>
        </>
      )}
      {state === "live" && (
        <>
          <MiniWaveform />
          <span className="text-sm font-medium whitespace-nowrap tabular-nums">
            On the call {clock(elapsedSeconds)}
          </span>
          {/* Without a followed call there is nothing to open, so the button stays away. */}
          {liveCall && (
            <button
              type="button"
              onClick={onListenIn}
              className="min-h-8 rounded-control bg-paper/15 px-3 text-sm font-medium whitespace-nowrap hover:bg-paper/25"
            >
              Listen in
            </button>
          )}
        </>
      )}
      {state === "done" && (
        <>
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-tulsi" />
          <span className="text-sm font-medium whitespace-nowrap">
            {call.durationSeconds === null
              ? "Spoke today"
              : `Spoke for ${formatDuration(call.durationSeconds)}`}
          </span>
        </>
      )}
    </DynamicIslandStatus>
  );
}
