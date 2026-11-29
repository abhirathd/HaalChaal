import type { TranscriptTurn } from "@haalchaal/contracts";
import { cn } from "@/lib/utils";
import { formatOffset, languageName } from "../lib/call-labels";

interface TranscriptTurnItemProps {
  turn: TranscriptTurn;
  /** Who is speaking: the persona's name or how the family addresses the parent. */
  speakerName: string;
}

/** One line of the conversation; the persona's turns sit on the left, the parent's on the right. */
export function TranscriptTurnItem({ turn, speakerName }: TranscriptTurnItemProps) {
  const isParent = turn.speaker === "parent";

  return (
    <li className={cn("flex", isParent ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[92%] space-y-2 rounded-[14px] border px-4 py-3 md:max-w-[60ch]",
          isParent ? "border-neel bg-paper" : "border-line bg-wall",
        )}
      >
        <p className="text-sm font-semibold">{speakerName}</p>
        <p lang={turn.language} className="leading-relaxed">
          {turn.text}
        </p>
        <p className="text-sm text-ink-soft">
          {languageName(turn.language)}, {formatOffset(turn.offsetSeconds)}
        </p>
      </div>
    </li>
  );
}
