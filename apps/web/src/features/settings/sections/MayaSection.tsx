import type { Parent } from "@haalchaal/contracts";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { FormField } from "../components/FormField";
import { OptionRadioGroup } from "../components/OptionRadioGroup";
import { SaveButton } from "../components/SaveButton";
import { SettingsSection } from "../components/SettingsSection";
import { useUpdateParent } from "../components/useUpdateParent";
import { isFormEqual, requiredError } from "../logic/form";

type Persona = Parent["persona"];

const GENDER_OPTIONS = [
  { value: "female", label: "A woman's voice" },
  { value: "male", label: "A man's voice" },
] as const;

const TONE_OPTIONS = [
  { value: "calm", label: "Calm", description: "Soft and unhurried. Suits most mornings." },
  {
    value: "playful",
    label: "Playful",
    description: "Light and friendly, with a little teasing and laughter.",
  },
  {
    value: "firm",
    label: "Firm",
    description: "Clear and direct. Helps with reminders she tends to skip.",
  },
] as const;

/** What Maya is called, which voice she uses and how she sounds on the phone. */
export function MayaSection({ parent }: { parent: Parent }) {
  const { save, isSaving } = useUpdateParent(parent.id);
  const [persona, setPersona] = useState<Persona>(parent.persona);
  const [showErrors, setShowErrors] = useState(false);
  const nameError = requiredError(persona.name, "a name for the caller");
  const change = (patch: Partial<Persona>) => setPersona((current) => ({ ...current, ...patch }));

  function submit(event: FormEvent) {
    event.preventDefault();
    setShowErrors(true);
    if (nameError) return;
    save({ persona: { ...persona, name: persona.name.trim() } }, "Maya saved.");
  }

  return (
    <SettingsSection
      id="maya"
      title="Maya"
      description={`How the caller sounds when she phones ${parent.addressAs}.`}
    >
      <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
        <FormField
          id="maya-name"
          label="Her name"
          hint={`The name ${parent.addressAs} hears on the phone.`}
          error={showErrors ? nameError : undefined}
        >
          {(control) => (
            <Input
              {...control}
              className="h-11"
              value={persona.name}
              onChange={(event) => change({ name: event.target.value })}
            />
          )}
        </FormField>
        <OptionRadioGroup
          legend="Voice"
          idPrefix="maya-gender"
          value={persona.gender}
          options={GENDER_OPTIONS}
          onChange={(gender) => change({ gender })}
        />
        <OptionRadioGroup
          legend="Tone"
          idPrefix="maya-tone"
          value={persona.tone}
          options={TONE_OPTIONS}
          onChange={(tone) => change({ tone })}
        />
        <SaveButton
          label="Save Maya"
          isDirty={!isFormEqual(persona, parent.persona)}
          isSaving={isSaving}
        />
      </form>
    </SettingsSection>
  );
}
