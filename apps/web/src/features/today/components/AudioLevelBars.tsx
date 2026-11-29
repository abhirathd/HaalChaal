import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { TranscriptTurn } from "@haalchaal/contracts";
import { cn } from "@/lib/utils";
import { nextLevel, seededRandom } from "./call-progress";

const BARS_PER_SIDE = 12;
const TICK_MS = 110;

type Speaker = TranscriptTurn["speaker"];

interface AudioLevelBarsProps {
  callId: string;
  /** Moves only while the call is live; otherwise the bars rest. */
  isLive: boolean;
  currentSpeaker: Speaker;
  aiName: string;
  addressAs: string;
}

const flatLevels = (level: number) => Array.from({ length: BARS_PER_SIDE }, () => level);

/** A simulated level meter for each voice on the call; it shows who is talking, not real audio. */
export function AudioLevelBars({
  callId,
  isLive,
  currentSpeaker,
  aiName,
  addressAs,
}: AudioLevelBarsProps) {
  const prefersReducedMotion = useReducedMotion();
  const isAnimated = isLive && !prefersReducedMotion;
  const random = useMemo(() => seededRandom(callId), [callId]);
  const [assistantLevels, setAssistantLevels] = useState(() => flatLevels(0.1));
  const [parentLevels, setParentLevels] = useState(() => flatLevels(0.1));

  useEffect(() => {
    if (!isAnimated) return;
    const timer = window.setInterval(() => {
      const isAssistantSpeaking = currentSpeaker === "assistant";
      setAssistantLevels((levels) =>
        levels.map((level) => nextLevel(level, random, isAssistantSpeaking)),
      );
      setParentLevels((levels) =>
        levels.map((level) => nextLevel(level, random, !isAssistantSpeaking)),
      );
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [isAnimated, currentSpeaker, random]);

  const showsStillBars = isLive && !isAnimated;
  const isAssistantSpeaking = isLive && currentSpeaker === "assistant";
  const isParentSpeaking = isLive && currentSpeaker === "parent";

  return (
    <div className="grid grid-cols-2 gap-6" aria-hidden="true">
      <VoiceBars
        name={aiName}
        levels={showsStillBars ? flatLevels(isAssistantSpeaking ? 0.55 : 0.1) : assistantLevels}
        isSpeaking={isAssistantSpeaking}
        tone="bg-neel"
      />
      <VoiceBars
        name={addressAs}
        levels={showsStillBars ? flatLevels(isParentSpeaking ? 0.55 : 0.1) : parentLevels}
        isSpeaking={isParentSpeaking}
        tone="bg-tulsi"
      />
    </div>
  );
}

interface VoiceBarsProps {
  name: string;
  levels: number[];
  isSpeaking: boolean;
  tone: string;
}

function VoiceBars({ name, levels, isSpeaking, tone }: VoiceBarsProps) {
  return (
    <div className="space-y-2">
      <div className="flex h-14 items-center gap-[3px]">
        {levels.map((level, index) => (
          <span
            key={index}
            className={cn(
              "w-full rounded-full transition-[height,opacity] duration-100 motion-reduce:transition-none",
              tone,
              isSpeaking ? "opacity-100" : "opacity-40",
            )}
            style={{ height: `${Math.round(level * 100)}%` }}
          />
        ))}
      </div>
      <p className={cn("text-sm", isSpeaking ? "font-medium text-ink" : "text-ink-soft")}>{name}</p>
    </div>
  );
}
