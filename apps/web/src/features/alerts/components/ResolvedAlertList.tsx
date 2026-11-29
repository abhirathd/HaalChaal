import type { Alert } from "@haalchaal/contracts";
import { CheckCircle2 } from "lucide-react";
import { formatMoment } from "@/lib/alert-presentation";

interface ResolvedAlertListProps {
  alerts: readonly Alert[];
}

/** Alerts already dealt with, kept quiet so they never compete with open ones. */
export function ResolvedAlertList({ alerts }: ResolvedAlertListProps) {
  if (alerts.length === 0) return null;
  return (
    <section aria-labelledby="resolved-alerts-heading" className="mt-12 space-y-3">
      <h2 id="resolved-alerts-heading" className="text-xl font-bold">
        Resolved
      </h2>
      <ul className="divide-y divide-line rounded-xl border border-line">
        {alerts.map((alert) => (
          <li key={alert.id} className="flex items-start gap-3 px-4 py-3 text-ink-soft">
            <CheckCircle2 aria-hidden className="mt-1 size-4 shrink-0 text-tulsi" />
            <div className="min-w-0 flex-1">
              <p className="text-ink">{alert.title}</p>
              {alert.resolvedAt && (
                <p className="text-sm">
                  Resolved <time dateTime={alert.resolvedAt}>{formatMoment(alert.resolvedAt)}</time>
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
