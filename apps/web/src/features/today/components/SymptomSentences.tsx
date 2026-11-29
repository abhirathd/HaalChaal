import type { TodaySnapshot } from "@haalchaal/contracts";

interface SymptomSentencesProps {
  symptoms: TodaySnapshot["symptoms"];
  addressAs: string;
}

const withFullStop = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`);

/** What she mentioned about pain, sleep or appetite, as plain sentences. */
export function SymptomSentences({ symptoms, addressAs }: SymptomSentencesProps) {
  if (symptoms.length === 0) return null;
  return (
    <section aria-labelledby="symptoms-heading" className="space-y-2">
      <h2 id="symptoms-heading" className="text-lg font-bold">
        What {addressAs} mentioned
      </h2>
      {symptoms.map((symptom) => (
        <p key={`${symptom.type}-${symptom.detail}`} className="text-ink-soft">
          {withFullStop(symptom.detail)}
        </p>
      ))}
    </section>
  );
}
