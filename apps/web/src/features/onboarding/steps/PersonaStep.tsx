import { Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio-group";
import { ChoiceCard } from "../components/ChoiceCard";
import { StepHeading } from "../components/StepHeading";
import { TextField } from "@/components/forms/TextField";
import type { PersonaGender, PersonaTone } from "../wizard-state";
import type { StepProps } from "./step-props";

const VOICES: { value: PersonaGender; title: string }[] = [
  { value: "female", title: "A woman's voice" },
  { value: "male", title: "A man's voice" },
];

const TONES: { value: PersonaTone; title: string; line: string }[] = [
  { value: "calm", title: "Calm", line: "Soft and unhurried, like a neighbour who stops by." },
  { value: "playful", title: "Playful", line: "Light and cheerful, with a little teasing." },
  { value: "firm", title: "Firm", line: "Clear and direct, good when reminders get ignored." },
];

/** Step 5: the name, voice and tone of the person who calls. */
export function PersonaStep({ state, dispatch, errors }: StepProps) {
  return (
    <section>
      <StepHeading title="Who will call">
        Choose how the calls sound. Your parent will know the caller by this name.
      </StepHeading>
      <div className="space-y-8">
        <TextField
          id="persona-name"
          label="Name"
          hint="We suggest Maya."
          autoComplete="off"
          value={state.personaName}
          error={errors.personaName}
          onChange={(event) =>
            dispatch({ type: "set", field: "personaName", value: event.target.value })
          }
        />
        <fieldset className="space-y-2">
          <Label asChild>
            <legend>Voice</legend>
          </Label>
          <RadioGroup
            className="grid gap-3 sm:grid-cols-2"
            value={state.personaGender}
            onValueChange={(value) =>
              dispatch({ type: "set", field: "personaGender", value: value as PersonaGender })
            }
          >
            {VOICES.map(({ value, title }) => (
              <ChoiceCard key={value} id={`voice-${value}`} value={value} title={title} />
            ))}
          </RadioGroup>
        </fieldset>
        <fieldset className="space-y-2">
          <Label asChild>
            <legend>Tone</legend>
          </Label>
          <RadioGroup
            value={state.personaTone}
            onValueChange={(value) =>
              dispatch({ type: "set", field: "personaTone", value: value as PersonaTone })
            }
          >
            {TONES.map(({ value, title, line }) => (
              <ChoiceCard key={value} id={`tone-${value}`} value={value} title={title}>
                {line}
              </ChoiceCard>
            ))}
          </RadioGroup>
        </fieldset>
      </div>
    </section>
  );
}
