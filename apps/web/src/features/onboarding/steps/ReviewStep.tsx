import { ReviewSection } from "../components/ReviewSection";
import { StepHeading } from "../components/StepHeading";
import {
  LANGUAGE_NAMES,
  STEP_ABOUT,
  STEP_CALLS,
  STEP_MEDICINES,
  STEP_PERSONA,
  STEP_PHONE,
} from "../constants";
import { formatClock, type WizardState } from "../wizard-state";

interface ReviewStepProps {
  state: WizardState;
  onEdit: (step: number) => void;
}

function joinWords(words: string[]): string {
  if (words.length <= 1) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

/** Step 6: everything entered, in plain sentences, each with an Edit link back to its step. */
export function ReviewStep({ state, onEdit }: ReviewStepProps) {
  const languages = [
    state.primaryLanguage,
    ...state.otherLanguages.filter((c) => c !== state.primaryLanguage),
  ];
  const medicineNames = state.medicines.map((medicine) => medicine.name);

  return (
    <section>
      <StepHeading title="Check and add">
        Nothing is saved until you choose Add {state.name || "your parent"}.
      </StepHeading>
      <div>
        <ReviewSection title="About them" onEdit={() => onEdit(STEP_ABOUT)}>
          <p>
            {state.name}, who you call {state.addressAs}, lives in {state.city}. You are their{" "}
            {state.adminRelation === "other" ? "family member" : state.adminRelation} and live in{" "}
            {state.adminCity}.
          </p>
        </ReviewSection>
        <ReviewSection title="Phone" onEdit={() => onEdit(STEP_PHONE)}>
          <p>
            {state.personaName} will call +91 {state.phoneDigits}. The number is confirmed.
          </p>
        </ReviewSection>
        <ReviewSection title="Language and calls" onEdit={() => onEdit(STEP_CALLS)}>
          <p>
            {state.personaName} speaks {joinWords(languages.map((code) => LANGUAGE_NAMES[code]))}{" "}
            and calls at {joinWords([...state.callTimes].sort().map(formatClock))}.
          </p>
          <p>
            {state.conditions.length > 0
              ? `Health conditions: ${joinWords(state.conditions)}.`
              : "No health conditions added."}{" "}
            {state.dementiaFlag
              ? `${state.personaName} will speak slowly and repeat gently.`
              : `${state.personaName} will speak at a usual pace.`}
          </p>
        </ReviewSection>
        <ReviewSection title="Medicines" onEdit={() => onEdit(STEP_MEDICINES)}>
          <p>
            {medicineNames.length > 0
              ? `${state.personaName} will remind about ${joinWords(medicineNames)}.`
              : "No medicines yet. You can add them later in Settings."}
          </p>
        </ReviewSection>
        <ReviewSection title="Maya" onEdit={() => onEdit(STEP_PERSONA)}>
          <p>
            The caller is {state.personaName}, with a{" "}
            {state.personaGender === "female" ? "woman's" : "man's"} voice and a {state.personaTone}{" "}
            tone.
          </p>
        </ReviewSection>
      </div>
    </section>
  );
}
