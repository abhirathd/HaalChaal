import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface CheckboxOption<Value extends string> {
  value: Value;
  label: string;
}

interface OptionCheckboxGroupProps<Value extends string> {
  legend: string;
  idPrefix: string;
  selected: readonly Value[];
  options: readonly CheckboxOption<Value>[];
  onChange: (selected: Value[]) => void;
  hint?: string;
  error?: string;
}

/** A choice of several. Keeps the selection in the order the options are listed. */
export function OptionCheckboxGroup<Value extends string>({
  legend,
  idPrefix,
  selected,
  options,
  onChange,
  hint,
  error,
}: OptionCheckboxGroupProps<Value>) {
  const describedBy = [hint ? `${idPrefix}-hint` : null, error ? `${idPrefix}-error` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <fieldset aria-describedby={describedBy || undefined} className="space-y-2">
      <legend className="text-base font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const id = `${idPrefix}-${option.value}`;
          return (
            <div
              key={option.value}
              className="flex min-h-11 items-center gap-2 rounded-card border border-line bg-paper px-3"
            >
              <Checkbox
                id={id}
                checked={selected.includes(option.value)}
                onCheckedChange={(checked) =>
                  onChange(
                    options
                      .filter((other) =>
                        other.value === option.value
                          ? checked === true
                          : selected.includes(other.value),
                      )
                      .map((other) => other.value),
                  )
                }
              />
              <Label htmlFor={id} className="text-base">
                {option.label}
              </Label>
            </div>
          );
        })}
      </div>
      {hint && (
        <p id={`${idPrefix}-hint`} className="text-base text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${idPrefix}-error`} className="text-base font-medium text-sindoor">
          {error}
        </p>
      )}
    </fieldset>
  );
}
