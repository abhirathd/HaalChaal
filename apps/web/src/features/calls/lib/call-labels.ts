import type { CallSummary, CallType, LanguageCode } from "@haalchaal/contracts";
import { CheckCircle2, Clock, PhoneMissed, PhoneOff, type LucideIcon } from "lucide-react";

const CALL_TYPE_LABELS: Record<CallType, string> = {
  daily_checkin: "Daily check-in",
  reminder: "Reminder",
  onboarding: "Onboarding call",
  callback: "Call back",
  inbound: "She called",
  retry: "Retry",
};

/** A call's type in words: "Daily check-in", "She called". */
export const callTypeLabel = (type: CallType): string => CALL_TYPE_LABELS[type];

interface CallOutcome {
  label: string;
  icon: LucideIcon;
  /** Text colour class; the label and icon carry the meaning too. */
  tone: string;
}

const OUTCOMES: Record<CallSummary["status"], CallOutcome> = {
  completed: { label: "Answered", icon: CheckCircle2, tone: "text-tulsi" },
  no_answer: { label: "No answer", icon: PhoneMissed, tone: "text-sindoor" },
  dropped: { label: "Dropped", icon: PhoneOff, tone: "text-sindoor" },
  queued: { label: "Waiting to start", icon: Clock, tone: "text-neel" },
  ringing: { label: "Ringing", icon: Clock, tone: "text-neel" },
  in_progress: { label: "In progress", icon: Clock, tone: "text-neel" },
};

/** The outcome of a call as a word, an icon and a colour. */
export const callOutcome = (status: CallSummary["status"]): CallOutcome => OUTCOMES[status];

const languageNames = new Intl.DisplayNames(["en"], { type: "language" });

/** "mr" to "Marathi". */
export const languageName = (code: LanguageCode): string => languageNames.of(code) ?? code;

/** 75 seconds to "1:15". */
export function formatOffset(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}
