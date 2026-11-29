import { LanguageCode, type Parent } from "@haalchaal/contracts";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "../components/FormField";
import { OptionCheckboxGroup } from "../components/OptionCheckboxGroup";
import { SaveButton } from "../components/SaveButton";
import { SettingsSection } from "../components/SettingsSection";
import { useUpdateParent } from "../components/useUpdateParent";
import { isFormEqual } from "../logic/form";
import { LANGUAGE_CODES, LANGUAGE_NAMES } from "../logic/languages";
import {
  parseConditions,
  profileToBody,
  profileToForm,
  validateProfile,
  type ProfileForm,
} from "../logic/profileForm";

/** Her name, phone, city, languages, conditions and the memory-care flag. */
export function ProfileSection({ parent }: { parent: Parent }) {
  const { save, isSaving } = useUpdateParent(parent.id);
  const [form, setForm] = useState<ProfileForm>(() => profileToForm(parent));
  const [showErrors, setShowErrors] = useState(false);

  const errors = showErrors ? validateProfile(form) : {};
  const isDirty = !isFormEqual(form, profileToForm(parent));
  const conditions = parseConditions(form.conditionsText);
  const otherLanguageOptions = LANGUAGE_CODES.filter((code) => code !== form.primaryLanguage).map(
    (code) => ({ value: code, label: LANGUAGE_NAMES[code] }),
  );
  const change = (patch: Partial<ProfileForm>) => setForm((current) => ({ ...current, ...patch }));

  function submit(event: FormEvent) {
    event.preventDefault();
    setShowErrors(true);
    if (Object.keys(validateProfile(form)).length > 0) return;
    save(profileToBody(form), "Profile saved.");
  }

  return (
    <SettingsSection
      id="profile"
      title="Her profile"
      description={`The basics Maya uses when she calls ${parent.addressAs}.`}
    >
      <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
        <FormField id="profile-name" label="Name" error={errors.name}>
          {(control) => (
            <Input
              {...control}
              className="h-11"
              value={form.name}
              onChange={(event) => change({ name: event.target.value })}
            />
          )}
        </FormField>
        <FormField
          id="profile-address-as"
          label="How Maya addresses her"
          hint="The word Maya says at the start of a call, such as Aai or Papa."
          error={errors.addressAs}
        >
          {(control) => (
            <Input
              {...control}
              className="h-11"
              value={form.addressAs}
              onChange={(event) => change({ addressAs: event.target.value })}
            />
          )}
        </FormField>
        <FormField id="profile-phone" label="Phone number" error={errors.phone}>
          {(control) => (
            <Input
              {...control}
              type="tel"
              className="h-11"
              value={form.phone}
              onChange={(event) => change({ phone: event.target.value })}
            />
          )}
        </FormField>
        <FormField id="profile-city" label="City">
          {(control) => (
            <Input
              {...control}
              className="h-11"
              value={form.city}
              onChange={(event) => change({ city: event.target.value })}
            />
          )}
        </FormField>
        <FormField id="profile-language" label="Main language">
          {(control) => (
            <Select
              value={form.primaryLanguage}
              onValueChange={(value) => {
                const language = LanguageCode.safeParse(value);
                if (language.success) change({ primaryLanguage: language.data });
              }}
            >
              <SelectTrigger {...control} className="h-11 w-full max-w-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGE_CODES.map((code) => (
                  <SelectItem key={code} value={code}>
                    {LANGUAGE_NAMES[code]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>
        <OptionCheckboxGroup
          legend="Other languages she speaks"
          idPrefix="profile-other-language"
          selected={form.otherLanguages}
          options={otherLanguageOptions}
          onChange={(otherLanguages) => change({ otherLanguages })}
        />
        <FormField
          id="profile-conditions"
          label="Health conditions"
          hint="Separate them with commas, for example diabetes, high blood pressure."
        >
          {(control) => (
            <div className="space-y-2">
              <Input
                {...control}
                className="h-11"
                value={form.conditionsText}
                onChange={(event) => change({ conditionsText: event.target.value })}
              />
              {conditions.length > 0 && (
                <ul className="flex flex-wrap gap-2" aria-label="Conditions">
                  {conditions.map((condition) => (
                    <li key={condition}>
                      <Badge variant="outline" className="text-sm">
                        {condition}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </FormField>
        <div className="flex min-h-11 items-start gap-3 rounded-[14px] border border-line bg-paper p-3">
          <Checkbox
            id="profile-dementia"
            className="mt-1"
            checked={form.dementiaFlag}
            onCheckedChange={(checked) => change({ dementiaFlag: checked === true })}
            aria-describedby="profile-dementia-hint"
          />
          <div className="space-y-0.5">
            <Label htmlFor="profile-dementia" className="text-base">
              She has memory loss or dementia
            </Label>
            <p id="profile-dementia-hint" className="text-ink-soft">
              Her answers are still written down, but they are marked unverified. Maya will not
              treat them as certain.
            </p>
          </div>
        </div>
        <SaveButton label="Save profile" isDirty={isDirty} isSaving={isSaving} />
      </form>
    </SettingsSection>
  );
}
