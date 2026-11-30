import { useEffect, useState } from "react";

/** The current time in milliseconds, refreshed every second while `isTicking` is true. */
export function useNow(isTicking: boolean): number {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!isTicking) return;
    // Ticking may resume long after the last sample, so refresh at once; this syncs with the clock.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNowMs(Date.now());
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [isTicking]);

  return nowMs;
}
