import type { Mood } from "@haalchaal/contracts";

const SCALE = [1, 2, 3, 4, 5] as const;

interface MoodNoteProps {
  mood: Mood;
  familyMessage: string | null;
  addressAs: string;
  aiName: string;
}

/** Mood and the message she left for the family, written like a note on paper. */
export function MoodNote({ mood, familyMessage, addressAs, aiName }: MoodNoteProps) {
  return (
    <section
      aria-labelledby="mood-heading"
      className="space-y-5 rounded-xl border border-line bg-paper paper-grain p-5"
    >
      <div>
        <h2 id="mood-heading" className="text-lg font-bold">
          How {addressAs} sounded
        </h2>
        <p className="mt-1 text-xl">{mood.label}</p>
        {mood.score !== null && (
          <div className="mt-3 flex gap-1.5" role="img" aria-label={`Mood ${mood.score} out of 5`}>
            {SCALE.map((step) => (
              <span
                key={step}
                className={
                  step <= (mood.score ?? 0)
                    ? "h-2 flex-1 rounded-full bg-neel"
                    : "h-2 flex-1 rounded-full bg-line"
                }
              />
            ))}
          </div>
        )}
        <p className="mt-2 text-sm text-ink-soft">This is a trend, not a diagnosis.</p>
      </div>

      {familyMessage && (
        <figure className="border-t border-dashed border-line pt-4">
          <figcaption className="text-sm text-ink-soft">
            {addressAs} asked {aiName} to tell you
          </figcaption>
          <blockquote className="mt-1 font-display text-lg leading-relaxed">
            “{familyMessage}”
          </blockquote>
        </figure>
      )}
    </section>
  );
}
