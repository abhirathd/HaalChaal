import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface RadioOption<Value extends string> {
  value: Value;
  label: string;
  /** One line saying what choosing this means. */
  description?: string;
}

interface OptionRadioGroupProps<Value extends string> {
  /** Name of the group, read out before the options. */
  legend: string;
  idPrefix: string;
  value: Value;
  options: readonly RadioOption<Value>[];
  onChange: (value: Value) => void;
}

/** A choice of one, where each option can explain itself in a line. */
export function OptionRadioGroup<Value extends string>({
  legend,
  idPrefix,
  value,
  options,
  onChange,
}: OptionRadioGroupProps<Value>) {
  return (
    <div className="space-y-2">
      <p id={`${idPrefix}-legend`} className="text-base font-medium">
        {legend}
      </p>
      <RadioGroup
        aria-labelledby={`${idPrefix}-legend`}
        value={value}
        onValueChange={(next) => {
          const match = options.find((option) => option.value === next);
          if (match) onChange(match.value);
        }}
      >
        {options.map((option) => (
          <div
            key={option.value}
            className="flex min-h-11 items-start gap-3 rounded-[14px] border border-line bg-paper p-3"
          >
            <RadioGroupItem
              id={`${idPrefix}-${option.value}`}
              value={option.value}
              className="mt-1"
            />
            <Label
              htmlFor={`${idPrefix}-${option.value}`}
              className="flex-1 flex-col items-start gap-0.5 text-base leading-snug"
            >
              <span className="font-semibold">{option.label}</span>
              {option.description && (
                <span className="font-normal text-ink-soft">{option.description}</span>
              )}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
}
