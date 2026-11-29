import type { Alert } from "@haalchaal/contracts";
import { AlertTriangle, Info, Siren, type LucideIcon } from "lucide-react";

type Severity = Alert["severity"];

interface SeverityPresentation {
  word: string;
  icon: LucideIcon;
  badgeVariant: "urgent" | "attention" | "secondary";
  borderClass: string;
}

const presentations: Record<Severity, SeverityPresentation> = {
  urgent: { word: "Urgent", icon: Siren, badgeVariant: "urgent", borderClass: "border-sindoor" },
  high: {
    word: "Needs a look",
    icon: AlertTriangle,
    badgeVariant: "attention",
    borderClass: "border-haldi",
  },
  normal: {
    word: "Good to know",
    icon: Info,
    badgeVariant: "secondary",
    borderClass: "border-line",
  },
};

/** The word, icon and colour that say how serious an alert is. Never colour alone. */
export const presentSeverity = (severity: Severity): SeverityPresentation =>
  presentations[severity];

/** Newest first, without changing the list it was given. */
export const newestFirst = (alerts: readonly Alert[]): Alert[] =>
  [...alerts].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

const momentFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

/** "29 Nov, 8:05 am" in India time. */
export const formatMoment = (iso: string): string => momentFormatter.format(new Date(iso));
