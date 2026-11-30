import { Pause, Play } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatOffset } from "../lib/call-labels";
import { waveformBars } from "../lib/waveform";

const BAR_COUNT = 64;

interface WaveformPlayerProps {
  callId: string;
  /** null when the call was not recorded. */
  recordingUrl: string | null;
}

/** A play button and a row of bars that fill as the recording plays. */
export function WaveformPlayer({ callId, recordingUrl }: WaveformPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSeconds, setCurrentSeconds] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [hasPlaybackError, setHasPlaybackError] = useState(false);
  const bars = useMemo(() => waveformBars(callId, BAR_COUNT), [callId]);
  const progress = totalSeconds > 0 ? currentSeconds / totalSeconds : 0;
  const filledBars = Math.round(progress * BAR_COUNT);

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    setHasPlaybackError(false);
    audio.play().catch(() => setHasPlaybackError(true));
  };

  return (
    <section
      aria-label="Recording"
      className="flex flex-wrap items-center gap-4 rounded-panel border border-line bg-paper p-5 md:p-6"
    >
      <Button
        onClick={togglePlayback}
        disabled={recordingUrl === null}
        aria-label={isPlaying ? "Pause recording" : "Play recording"}
        className="size-11 shrink-0 rounded-full p-0"
      >
        {isPlaying ? (
          <Pause aria-hidden className="size-5" />
        ) : (
          <Play aria-hidden className="size-5" />
        )}
      </Button>
      <div className="relative min-w-48 flex-1 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-ring">
        <svg viewBox={`0 0 ${BAR_COUNT * 4} 48`} className="h-12 w-full" aria-hidden>
          {bars.map((height, index) => (
            <rect
              key={index}
              x={index * 4 + 0.5}
              y={24 - (height * 44) / 2}
              width={3}
              height={height * 44}
              rx={1.5}
              className={index < filledBars ? "fill-neel" : "fill-line"}
            />
          ))}
        </svg>
        {recordingUrl && (
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.floor(totalSeconds))}
            value={Math.floor(currentSeconds)}
            aria-label="Position in the recording"
            aria-valuetext={`${formatOffset(Math.floor(currentSeconds))} of ${formatOffset(Math.floor(totalSeconds))}`}
            onChange={(event) => {
              if (audioRef.current) audioRef.current.currentTime = Number(event.target.value);
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        )}
      </div>
      <p className="text-sm text-ink-soft">
        {recordingUrl
          ? `${formatOffset(Math.floor(currentSeconds))} of ${formatOffset(Math.floor(totalSeconds))}`
          : "No recording for this call"}
      </p>
      {hasPlaybackError && (
        <p role="alert" className="w-full text-sindoor">
          The recording could not be played. Check your connection and try again.
        </p>
      )}
      {recordingUrl && (
        <audio
          ref={audioRef}
          src={recordingUrl}
          preload="metadata"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onError={() => setHasPlaybackError(true)}
          onTimeUpdate={(event) => setCurrentSeconds(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => setTotalSeconds(event.currentTarget.duration)}
        />
      )}
    </section>
  );
}
