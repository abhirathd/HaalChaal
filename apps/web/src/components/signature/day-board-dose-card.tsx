import type { MedicineDose } from "@haalchaal/contracts";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { formatClock } from "@/lib/format";

interface DayBoardDoseCardProps {
  dose: MedicineDose;
  layoutId: string;
  aiName: string;
  addressAs: string;
}

const STATUS_STYLE: Record<MedicineDose["status"], { border: string; text: string }> = {
  taken: { border: "border-l-tulsi", text: "text-tulsi" },
  not_taken: { border: "border-l-sindoor", text: "text-sindoor" },
  unclear: { border: "border-l-haldi", text: "text-haldi-ink" },
  pending: { border: "border-l-line", text: "text-ink-soft" },
};

function statusWord(dose: MedicineDose): string {
  const unverified = dose.unverified ? " (unverified)" : "";
  switch (dose.status) {
    case "taken":
      return `Taken${unverified}`;
    case "not_taken":
      return `Missed${unverified}`;
    case "unclear":
      return `Not clear${unverified}`;
    case "pending":
      return `Due ${formatClock(dose.dueAt)}`;
  }
}

function statusSentence(dose: MedicineDose, aiName: string, addressAs: string): string {
  switch (dose.status) {
    case "taken":
      return `${addressAs} took it.`;
    case "not_taken":
      return `${addressAs} did not take it.`;
    case "unclear":
      return `It is not clear if ${addressAs} took it.`;
    case "pending":
      return `${aiName} will ask at ${formatClock(dose.dueAt)}.`;
  }
}

/** One medicine dose as a card whose colour and word follow its status. */
export function DayBoardDoseCard({ dose, layoutId, aiName, addressAs }: DayBoardDoseCardProps) {
  const style = STATUS_STYLE[dose.status];
  return (
    <motion.li
      layout
      layoutId={layoutId}
      className={cn("rounded-lg border border-l-4 border-line bg-paper p-3", style.border)}
    >
      <p className="font-medium text-ink">
        {dose.name} {dose.dose}
      </p>
      <p className={cn("text-sm font-medium", style.text)}>{statusWord(dose)}</p>
      <p className="text-sm text-ink-soft">{statusSentence(dose, aiName, addressAs)}</p>
    </motion.li>
  );
}
