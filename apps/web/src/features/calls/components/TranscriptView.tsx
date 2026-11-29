import type { TranscriptTurn } from "@haalchaal/contracts";
import { Link } from "react-router";
import { TranscriptTurnItem } from "./TranscriptTurnItem";

interface TranscriptViewProps {
  /** null when transcripts are hidden in Settings. */
  transcript: TranscriptTurn[] | null;
  personaName: string;
  addressAs: string;
}

/** The call as a conversation, or a plain line saying why there is none to show. */
export function TranscriptView({ transcript, personaName, addressAs }: TranscriptViewProps) {
  return (
    <section aria-labelledby="transcript-heading" className="space-y-4">
      <h2 id="transcript-heading" className="text-xl font-bold">
        What was said
      </h2>
      {transcript === null ? (
        <p className="text-ink-soft">
          Transcripts are turned off in Settings.{" "}
          <Link
            to="../../settings"
            relative="path"
            className="text-neel underline underline-offset-4"
          >
            Open Settings
          </Link>
        </p>
      ) : transcript.length === 0 ? (
        <p className="text-ink-soft">She did not pick up, so there is nothing to show.</p>
      ) : (
        <ol className="space-y-3">
          {transcript.map((turn) => (
            <TranscriptTurnItem
              key={`${turn.offsetSeconds}-${turn.speaker}`}
              turn={turn}
              speakerName={turn.speaker === "parent" ? addressAs : personaName}
            />
          ))}
        </ol>
      )}
    </section>
  );
}
