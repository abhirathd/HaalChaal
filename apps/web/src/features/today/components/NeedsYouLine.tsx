import type { Alert } from "@haalchaal/contracts";
import { AlertTriangleIcon, CheckIcon, InfoIcon } from "lucide-react";
import type { ReactNode } from "react";

type Line = { tone: string; icon: ReactNode; text: ReactNode } | null;

function describeAlerts(alerts: Alert[]): Line {
  if (alerts.length === 0) {
    return {
      tone: "text-tulsi",
      icon: <CheckIcon aria-hidden className="size-4 shrink-0" />,
      text: <span className="font-medium">Nothing needs you right now.</span>,
    };
  }
  // Same severity words as the Alerts page: only urgent or high alerts "need a look".
  const needsALook = alerts.some((alert) => alert.severity !== "normal");
  const noun = needsALook ? "need a look" : "to know";
  const count =
    alerts.length === 1
      ? `1 thing ${needsALook ? "needs a look" : "to know"}`
      : `${alerts.length} things ${noun}`;
  const tone = alerts.some((alert) => alert.severity === "urgent")
    ? "text-sindoor"
    : needsALook
      ? "text-haldi-ink"
      : "text-ink";
  const Icon = needsALook ? AlertTriangleIcon : InfoIcon;
  return {
    tone,
    icon: <Icon aria-hidden className="mt-1 size-4 shrink-0" />,
    text: (
      <span>
        <a href="#panel-needs-a-look" className="font-medium underline underline-offset-4">
          {count}
        </a>
        : {alerts.map((alert) => alert.title).join("; ")}.
      </span>
    ),
  };
}

/**
 * Under the headline: whether anything needs the reader, so it is seen without scrolling. One live
 * region stays mounted so changes are announced; urgent alerts interrupt, the rest wait their turn.
 */
export function NeedsYouLine({ alerts }: { alerts: Alert[] | undefined }) {
  const line = alerts ? describeAlerts(alerts) : null;
  const isUrgent = alerts?.some((alert) => alert.severity === "urgent") ?? false;
  return (
    <div role="status" aria-live={isUrgent ? "assertive" : "polite"}>
      {line && (
        <p className={`flex items-start gap-2 ${line.tone}`}>
          {line.icon}
          {line.text}
        </p>
      )}
    </div>
  );
}
