import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useApiQuery } from "@/lib/api/hooks";
import { isCallFinished } from "./components/call-progress";

const POLL_INTERVAL_MS = 2000;

/**
 * Follows one call: polls it every 2 seconds until it ends, counts the time on the call,
 * and refreshes today's board and the call list once it is over.
 */
export function useLiveCall(callId: string | null) {
  const queryClient = useQueryClient();
  const [elapsed, setElapsed] = useState({ callId: "", seconds: 0 });
  const call = useApiQuery(
    "calls.get",
    { params: { callId: callId ?? "" } },
    {
      enabled: callId !== null,
      refetchInterval: (query) =>
        query.state.data && isCallFinished(query.state.data.status) ? false : POLL_INTERVAL_MS,
    },
  );
  const isFinished = call.data ? isCallFinished(call.data.status) : false;

  useEffect(() => {
    if (callId === null) return;
    const startedAt = Date.now();
    if (isFinished) return;
    const timer = window.setInterval(
      () => setElapsed({ callId, seconds: Math.floor((Date.now() - startedAt) / 1000) }),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [callId, isFinished]);

  useEffect(() => {
    if (!isFinished) return;
    void queryClient.invalidateQueries({ queryKey: ["today.get"] });
    void queryClient.invalidateQueries({ queryKey: ["calls.list"] });
  }, [isFinished, queryClient]);

  const elapsedSeconds = elapsed.callId === callId ? elapsed.seconds : 0;
  return { call, isFinished, elapsedSeconds };
}
