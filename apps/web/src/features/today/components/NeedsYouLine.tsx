import type { Alert } from "@haalchaal/contracts";
import { AlertTriangleIcon, CheckIcon, InfoIcon } from "lucide-react";

/** Under the headline: whether anything needs the reader, so it is seen without scrolling. */
export function NeedsYouLine({ alerts }: { alerts: Alert[] | undefined }) {
  if (!alerts) return null;
  if (alerts.length === 0) {
    return (
      <p className="flex items-center gap-2 font-medium text-tulsi">
        <CheckIcon aria-hidden className="size-4 shrink-0" />
        Nothing needs you right now.
      </p>
    );
  }
  // Same severity words as the Alerts page: only urgent or high alerts "need a look".
  const needsALook = alerts.some((alert) => alert.severity !== "normal");
  const noun = needsALook ? "need a look" : "to know";
  const count =
    alerts.length === 1
      ? `1 thing ${needsALook ? "needs a look" : "to know"}`
      : `${alerts.length} things ${noun}`;
  const Icon = needsALook ? AlertTriangleIcon : InfoIcon;
  return (
    <p className={`flex items-start gap-2 ${needsALook ? "text-haldi-ink" : "text-ink"}`}>
      <Icon aria-hidden className="mt-1 size-4 shrink-0" />
      <span>
        <a href="#panel-needs-a-look" className="font-medium underline underline-offset-4">
          {count}
        </a>
        : {alerts.map((alert) => alert.title).join("; ")}.
      </span>
    </p>
  );
}
