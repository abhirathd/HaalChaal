import type { Alert } from "@haalchaal/contracts";
import { AnimatePresence } from "motion/react";
import { Panel, PanelError, PanelSkeleton } from "@/components/layout/Panel";
import { AlertCard } from "./AlertCard";

interface OpenAlertsPanelProps {
  /** Open alerts, newest first, with any just-resolved ones already removed. */
  alerts: Alert[] | undefined;
  aiName: string;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  onResolve: (alert: Alert) => void;
  className?: string;
}

/** Open alerts with the newest as the focal card. */
export function OpenAlertsPanel({
  alerts,
  aiName,
  isError,
  error,
  onRetry,
  onResolve,
  className,
}: OpenAlertsPanelProps) {
  return (
    <Panel title="Needs your attention" className={className}>
      {isError ? (
        <PanelError error={error} onRetry={onRetry} />
      ) : !alerts ? (
        <PanelSkeleton label="Loading open alerts" lines={5} />
      ) : alerts.length === 0 ? (
        <p className="text-ink-soft">
          Nothing needs your attention. {aiName} will tell you here if something changes.
        </p>
      ) : (
        <ul className="space-y-4" aria-label="Open alerts">
          <AnimatePresence initial={false} mode="popLayout">
            {alerts.map((alert, index) => (
              <AlertCard key={alert.id} alert={alert} isFocal={index === 0} onResolve={onResolve} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Panel>
  );
}
