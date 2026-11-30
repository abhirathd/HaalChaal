import type { Alert } from "@haalchaal/contracts";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useApiMutation } from "@/lib/api/hooks";
import { describeApiError } from "@/lib/api/error-message";

/**
 * Resolving an alert cannot be reversed on the server, so the alert is hidden at once and the
 * request is only sent when the undo window closes. Leaving the page also sends it.
 */
export function useUndoableResolve() {
  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<string>>(new Set());
  const [toastAlert, setToastAlert] = useState<Alert | null>(null);
  const waitingRef = useRef<Alert | null>(null);
  const unhide = useCallback((alertId: string) => {
    setHiddenIds((current) => {
      const next = new Set(current);
      next.delete(alertId);
      return next;
    });
  }, []);
  // Settling is handled here, from each request's own variables, because per-call callbacks
  // only run for the latest mutate call and a quick second resolve would strand the first alert.
  const mutation = useApiMutation("alerts.resolve", {
    invalidates: ["alerts.list", "today.get"],
    onSettled: (_data, _error, variables) => unhide(variables.params.alertId),
    onError: (error) => {
      toast.error(describeApiError(error));
    },
  });
  const sendRef = useRef(mutation.mutate);

  useEffect(() => {
    sendRef.current = mutation.mutate;
  });

  const send = useCallback(() => {
    const alert = waitingRef.current;
    if (!alert) return;
    waitingRef.current = null;
    sendRef.current({ params: { alertId: alert.id }, body: { status: "resolved" } });
  }, []);

  useEffect(() => send, [send]);

  const resolve = (alert: Alert) => {
    send();
    waitingRef.current = alert;
    setHiddenIds((current) => new Set(current).add(alert.id));
    setToastAlert(alert);
  };

  const undo = () => {
    const alert = waitingRef.current;
    waitingRef.current = null;
    if (alert) unhide(alert.id);
  };

  const closeToast = () => {
    send();
    setToastAlert(null);
  };

  return { hiddenIds, toastAlert, resolve, undo, closeToast };
}
