import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import type { TranscriptTurn } from "@haalchaal/contracts";
import { cn } from "@/lib/utils";

interface LiveTranscriptProps {
  /** null when the family has hidden transcripts in Settings. */
  transcript: TranscriptTurn[] | null;
  aiName: string;
  addressAs: string;
  isEnded: boolean;
}

/** The conversation as it happens; the newest line is announced politely to screen readers. */
export function LiveTranscript({ transcript, aiName, addressAs, isEnded }: LiveTranscriptProps) {
  const prefersReducedMotion = useReducedMotion();
  const list = useRef<HTMLOListElement>(null);
  const turns = transcript ?? [];
  const newest = turns.at(-1);
  const speakerName = (speaker: TranscriptTurn["speaker"]) =>
    speaker === "assistant" ? aiName : addressAs;

  useEffect(() => {
    const element = list.current;
    if (!element) return;
    element.scrollTo({
      top: element.scrollHeight,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [turns.length, prefersReducedMotion]);

  if (transcript === null) {
    return (
      <p className="text-ink-soft">
        Transcripts are hidden in Settings. You can show them there whenever you like.
      </p>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p className="sr-only" aria-live="polite">
        {newest ? `${speakerName(newest.speaker)}: ${newest.text}` : ""}
      </p>
      {turns.length === 0 ? (
        <p className="text-ink-soft">
          {isEnded
            ? "Nothing was said on this call."
            : `The conversation will show here once ${addressAs} picks up.`}
        </p>
      ) : (
        <ol
          ref={list}
          aria-label="Conversation so far"
          className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1"
        >
          {turns.map((turn) => (
            <li key={`${turn.offsetSeconds}-${turn.speaker}`} className="space-y-0.5">
              <p
                className={cn(
                  "text-sm font-medium",
                  turn.speaker === "assistant" ? "text-neel" : "text-tulsi",
                )}
              >
                {speakerName(turn.speaker)}
              </p>
              <p className="font-display leading-relaxed">{turn.text}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
