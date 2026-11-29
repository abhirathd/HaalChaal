import { useCallback, useEffect, useState } from "react";
import { revealedTurnCount } from "./landing-format";

const TURN_INTERVAL_MILLISECONDS = 1500;
const TICK_MILLISECONDS = 250;

/** Plays a transcript turn by turn from the moment it mounts; `replay` starts over. */
export function useSampleCall(turnTotal: number) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const revealedCount = revealedTurnCount(elapsedMs, TURN_INTERVAL_MILLISECONDS, turnTotal);
  const isFinished = revealedCount >= turnTotal;

  useEffect(() => {
    if (isFinished) return;
    const timer = window.setInterval(
      () => setElapsedMs((current) => current + TICK_MILLISECONDS),
      TICK_MILLISECONDS,
    );
    return () => window.clearInterval(timer);
  }, [isFinished]);

  const replay = useCallback(() => setElapsedMs(0), []);

  return { revealedCount, isFinished, replay };
}
