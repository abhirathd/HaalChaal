import type { Alert } from "@haalchaal/contracts";
import { CheckCircle2 } from "lucide-react";
import { Panel, PanelError, PanelSkeleton } from "@/components/layout/Panel";
import { formatMoment } from "@/lib/alert-presentation";

interface ResolvedAlertListProps {
  alerts: readonly Alert[] | undefined;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  className?: string;
}

/** Alerts already dealt with, kept quiet so they never compete with open ones. */
export function ResolvedAlertList({
  alerts,
  isError,
  error,
  onRetry,
  className,
}: ResolvedAlertListProps) {
  return (
    <Panel title="Resolved" className={className}>
      {isError ? (
        <PanelError error={error} onRetry={onRetry} />
      ) : !alerts ? (
        <PanelSkeleton label="Loading resolved alerts" lines={3} />
      ) : alerts.length === 0 ? (
        <p className="text-ink-soft">Alerts you mark resolved are kept here for reference.</p>
      ) : (
        <ul className="divide-y divide-line">
          {alerts.map((alert) => (
            <li key={alert.id} className="flex items-start gap-3 py-3 text-ink-soft first:pt-0">
              <CheckCircle2 aria-hidden className="mt-1 size-4 shrink-0 text-tulsi" />
              <div className="min-w-0 flex-1">
                <p className="text-ink">{alert.title}</p>
                {alert.resolvedAt && (
                  <p className="text-sm">
                    Resolved{" "}
                    <time dateTime={alert.resolvedAt}>{formatMoment(alert.resolvedAt)}</time>
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
