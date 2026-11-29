import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { MEDICINE_TIME_CHOICES } from "../constants";
import type { MedicineDraft, StepErrors } from "../wizard-state";
import { TextField } from "@/components/forms/TextField";

interface MedicineRowProps {
  medicine: MedicineDraft;
  position: number;
  errors: StepErrors;
  onChange: (changes: Partial<Omit<MedicineDraft, "id">>) => void;
  onRemove: () => void;
}

/** One medicine: its name, dose, when it is taken, how many are left and whether a miss is urgent. */
export function MedicineRow({ medicine, position, errors, onChange, onRemove }: MedicineRowProps) {
  const { id } = medicine;
  const timesError = errors[`${id}.times`];

  const toggleTime = (time: string, isChecked: boolean) =>
    onChange({
      times: isChecked ? [...medicine.times, time] : medicine.times.filter((t) => t !== time),
    });

  return (
    <li className="space-y-4 rounded-[14px] border border-line bg-paper p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id={`${id}-name`}
          label="Medicine name"
          autoComplete="off"
          value={medicine.name}
          error={errors[`${id}.name`]}
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <TextField
          id={`${id}-dose`}
          label="Dose"
          hint="As written on the strip, such as 500 mg or 1 tablet."
          autoComplete="off"
          value={medicine.dose}
          error={errors[`${id}.dose`]}
          onChange={(event) => onChange({ dose: event.target.value })}
        />
      </div>

      <fieldset aria-describedby={timesError ? `${id}-times-error` : undefined}>
        <legend className="mb-1 text-sm font-medium">When is it taken?</legend>
        <div className="flex flex-wrap gap-x-6">
          {MEDICINE_TIME_CHOICES.map(({ time, label }) => (
            <Label key={time} htmlFor={`${id}-time-${time}`} className="min-h-11 gap-2">
              <Checkbox
                id={`${id}-time-${time}`}
                checked={medicine.times.includes(time)}
                onCheckedChange={(checked) => toggleTime(time, checked === true)}
              />
              {label}
            </Label>
          ))}
        </div>
        {timesError && (
          <p id={`${id}-times-error`} role="alert" className="text-sm text-sindoor">
            {timesError}
          </p>
        )}
      </fieldset>

      <TextField
        id={`${id}-stock`}
        label="Tablets left at home"
        className="sm:w-56"
        type="number"
        inputMode="numeric"
        min={0}
        value={medicine.stockUnits}
        error={errors[`${id}.stockUnits`]}
        onChange={(event) => onChange({ stockUnits: event.target.value })}
      />

      <Label htmlFor={`${id}-critical`} className="min-h-11 items-start gap-2">
        <Checkbox
          id={`${id}-critical`}
          className="mt-0.5"
          checked={medicine.critical}
          onCheckedChange={(checked) => onChange({ critical: checked === true })}
        />
        <span className="space-y-1">
          <span className="block">Missing this one is serious</span>
          <span className="block font-normal text-ink-soft">
            You will get an urgent alert if a dose is missed.
          </span>
        </span>
      </Label>

      <Button type="button" variant="ghost" className="h-11" onClick={onRemove}>
        {`Remove medicine ${position}`}
      </Button>
    </li>
  );
}
