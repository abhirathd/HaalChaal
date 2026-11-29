import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatClock } from "@/lib/format";
import type { MedicineErrors, MedicineForm } from "../logic/medicineForm";
import { FormField } from "./FormField";
import { ListEditor } from "./ListEditor";

interface MedicineFieldsProps {
  form: MedicineForm;
  errors: MedicineErrors;
  onChange: (patch: Partial<MedicineForm>) => void;
}

/** The inputs of the medicine form: name, dose, times, stock, critical flag and chemist. */
export function MedicineFields({ form, errors, onChange }: MedicineFieldsProps) {
  return (
    <div className="space-y-5">
      <FormField id="medicine-name" label="Medicine name" error={errors.name}>
        {(control) => (
          <Input
            {...control}
            className="h-11"
            value={form.name}
            onChange={(event) => onChange({ name: event.target.value })}
          />
        )}
      </FormField>
      <FormField
        id="medicine-dose"
        label="Dose"
        hint="As written on the strip, for example 500 mg or 1 tablet."
        error={errors.dose}
      >
        {(control) => (
          <Input
            {...control}
            className="h-11"
            value={form.dose}
            onChange={(event) => onChange({ dose: event.target.value })}
          />
        )}
      </FormField>
      <ListEditor
        id="medicine-times"
        label="Times she takes it"
        items={form.times}
        inputType="time"
        itemNoun="time"
        addLabel="Add time"
        emptyText="No times yet."
        error={errors.times}
        formatItem={formatClock}
        onChange={(times) => onChange({ times })}
      />
      <FormField
        id="medicine-stock"
        label="Tablets left at home"
        hint="Maya uses this to tell you when to order more."
        error={errors.stockUnits}
      >
        {(control) => (
          <Input
            {...control}
            inputMode="numeric"
            className="h-11 max-w-32"
            value={form.stockUnits}
            onChange={(event) => onChange({ stockUnits: event.target.value })}
          />
        )}
      </FormField>
      <div className="flex min-h-11 items-start gap-3 rounded-[14px] border border-line bg-paper p-3">
        <Checkbox
          id="medicine-critical"
          className="mt-1"
          checked={form.critical}
          onCheckedChange={(checked) => onChange({ critical: checked === true })}
          aria-describedby="medicine-critical-hint"
        />
        <div className="space-y-0.5">
          <Label htmlFor="medicine-critical" className="text-base">
            This is a critical medicine
          </Label>
          <p id="medicine-critical-hint" className="text-ink-soft">
            If she misses a dose, you get an urgent alert straight away.
          </p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="medicine-chemist-name"
          label="Chemist name (optional)"
          error={errors.chemistName}
        >
          {(control) => (
            <Input
              {...control}
              className="h-11"
              value={form.chemistName}
              onChange={(event) => onChange({ chemistName: event.target.value })}
            />
          )}
        </FormField>
        <FormField
          id="medicine-chemist-phone"
          label="Chemist phone (optional)"
          error={errors.chemistPhone}
        >
          {(control) => (
            <Input
              {...control}
              type="tel"
              className="h-11"
              value={form.chemistPhone}
              onChange={(event) => onChange({ chemistPhone: event.target.value })}
            />
          )}
        </FormField>
      </div>
    </div>
  );
}
