import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { landingData } from "../landing-data";
import { languageName, speakerName } from "../landing-format";
import { useSampleCall } from "../use-sample-call";
import { VoiceBars } from "./VoiceBars";

/** The turn-by-turn transcript. It mounts when the dialog opens, so every open starts at turn one. */
export function SampleCallPlayer() {
  const { transcript, persona, addressAs } = landingData;
  const { revealedCount, isFinished, replay } = useSampleCall(transcript.length);
  const turns = transcript.slice(0, revealedCount);
  const endRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [revealedCount]);

  return (
    <>
      <VoiceBars isSpeaking={!isFinished} barCount={36} className="h-12" />
      <ol
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Call so far"
        className="flex max-h-[45vh] flex-col gap-3 overflow-y-auto pr-1"
      >
        {turns.map((turn, index) => (
          <li
            key={index}
            ref={index === turns.length - 1 ? endRef : undefined}
            className={cn(
              "max-w-[90%] rounded-[14px] px-4 py-3",
              turn.speaker === "assistant"
                ? "self-start bg-neel-soft"
                : "self-end border border-line bg-wall",
            )}
          >
            <p className="text-sm text-ink-soft">
              <span className="font-semibold text-ink">
                {speakerName(turn.speaker, persona, addressAs)}
              </span>
              , in {languageName(turn.language)}
            </p>
            <p lang={turn.language}>{turn.text}</p>
          </li>
        ))}
      </ol>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          {isFinished ? "End of call." : `Turn ${revealedCount} of ${transcript.length}`}
        </p>
        <Button variant="outline" className="min-h-11 rounded-[10px]" onClick={replay}>
          Replay
        </Button>
      </div>
    </>
  );
}
