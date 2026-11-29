import type { TranscriptTurn } from "@haalchaal/contracts";
import { cn } from "@/lib/utils";
import { formatOffset, languageName } from "../lib/call-labels";

interface TranscriptTurnItemProps {
  turn: TranscriptTurn;
  /** Who is speaking, in her words: the persona's name or how the family addresses the parent. */
  speakerName: string;
}

/** One line of the conversation; Maya's turns sit on the left, the parent's on the right. */
export function TranscriptTurnItem({ turn, speakerName }: TranscriptTurnItemProps) {
  const isParent = turn.speaker === "parent";

  return (
    <li className={cn("flex", isParent ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] space-y-1 rounded-xl border px-4 py-3 sm:max-w-[70%]",
          isParent ? "border-neel bg-paper" : "border-line bg-wall",
        )}
      >
        <p className="text-sm font-semibold">{speakerName}</p>
        <p lang={turn.language}>{turn.text}</p>
        <p className="text-sm text-ink-soft">
          {languageName(turn.language)}, {formatOffset(turn.offsetSeconds)}
        </p>
      </div>
    </li>
  );
}
