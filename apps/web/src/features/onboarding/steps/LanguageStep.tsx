import type { LanguageCode } from "@haalchaal/contracts";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CallTimesField } from "../components/CallTimesField";
import { ChipInput } from "../components/ChipInput";
import { StepHeading } from "../components/StepHeading";
import { LANGUAGE_CODES, LANGUAGE_NAMES } from "../constants";
import type { StepProps } from "./step-props";

/** Step 3: the language Maya speaks, when she calls, health conditions and the memory flag. */
export function LanguageStep({ state, dispatch, errors }: StepProps) {
  const toggleOtherLanguage = (code: LanguageCode, isChecked: boolean) =>
    dispatch({
      type: "set",
      field: "otherLanguages",
      value: isChecked
        ? [...state.otherLanguages, code]
        : state.otherLanguages.filter((language) => language !== code),
    });

  return (
    <section>
      <StepHeading title="Language and calls">
        Maya speaks the way your parent does. You can change all of this later in Settings.
      </StepHeading>
      <div className="space-y-8">
        <div>
          <Label htmlFor="primary-language" className="mb-2">
            The language they speak most
          </Label>
          <Select
            value={state.primaryLanguage}
            onValueChange={(value) =>
              dispatch({ type: "set", field: "primaryLanguage", value: value as LanguageCode })
            }
          >
            <SelectTrigger id="primary-language" className="h-11 w-full sm:w-64">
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
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Other languages they understand</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {LANGUAGE_CODES.filter((code) => code !== state.primaryLanguage).map((code) => (
              <Label key={code} htmlFor={`other-language-${code}`} className="min-h-11 gap-2">
                <Checkbox
                  id={`other-language-${code}`}
                  checked={state.otherLanguages.includes(code)}
                  onCheckedChange={(checked) => toggleOtherLanguage(code, checked === true)}
                />
                {LANGUAGE_NAMES[code]}
              </Label>
            ))}
          </div>
        </fieldset>

        <CallTimesField
          times={state.callTimes}
          error={errors.callTimes}
          onChange={(value) => dispatch({ type: "set", field: "callTimes", value })}
        />

        <ChipInput
          id="conditions"
          label="Health conditions"
          hint="Optional. Type one, such as diabetes or high blood pressure, and press Enter."
          values={state.conditions}
          onChange={(value) => dispatch({ type: "set", field: "conditions", value })}
        />

        <div className="flex items-start justify-between gap-4 rounded-[14px] border border-line bg-paper p-4">
          <div className="space-y-1">
            <Label htmlFor="dementia-flag">They sometimes forget things</Label>
            <p id="dementia-flag-hint" className="text-sm text-ink-soft">
              Turn this on if they have dementia or often lose track of the day. Maya will speak
              more slowly, repeat gently and never correct them sharply.
            </p>
          </div>
          <Switch
            id="dementia-flag"
            aria-describedby="dementia-flag-hint"
            checked={state.dementiaFlag}
            onCheckedChange={(value) => dispatch({ type: "set", field: "dementiaFlag", value })}
          />
        </div>
      </div>
    </section>
  );
}
