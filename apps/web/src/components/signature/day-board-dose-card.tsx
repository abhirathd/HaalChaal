import type { MedicineDose } from "@haalchaal/contracts";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { formatClock } from "@/lib/format";

interface DayBoardDoseCardProps {
  dose: MedicineDose;
  layoutId: string;
  aiName: string;
  addressAs: string;
}

const STATUS_CHIP: Record<MedicineDose["status"], "fine" | "urgent" | "attention" | "outline"> = {
  taken: "fine",
  not_taken: "urgent",
  unclear: "attention",
  pending: "outline",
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
  return (
    <motion.li
      layout
      layoutId={layoutId}
      className="rounded-[14px] border border-line bg-paper p-3"
    >
      <div className="flex min-w-0 items-center justify-between gap-2">
        <p className="truncate font-medium whitespace-nowrap text-ink">
          {dose.name} {dose.dose}
        </p>
        <Badge variant={STATUS_CHIP[dose.status]} className="shrink-0 rounded-[10px]">
          {statusWord(dose)}
        </Badge>
      </div>
      <p className="mt-1 text-sm text-ink-soft">{statusSentence(dose, aiName, addressAs)}</p>
    </motion.li>
  );
}
