import { XIcon } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ChipInputProps {
  id: string;
  label: string;
  hint: string;
  values: string[];
  onChange: (values: string[]) => void;
}

/** Free-text list: type a word, press Enter or Add, and it becomes a chip that can be removed. */
export function ChipInput({ id, label, hint, values, onChange }: ChipInputProps) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const text = draft.trim();
    if (text === "") return;
    const isDuplicate = values.some((value) => value.toLowerCase() === text.toLowerCase());
    if (!isDuplicate) onChange([...values, text]);
    setDraft("");
  };

  const addOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    add();
  };

  return (
    <div>
      <Label htmlFor={id} className="mb-2">
        {label}
      </Label>
      <div className="flex gap-2">
        <Input
          id={id}
          className="h-11"
          aria-describedby={`${id}-hint`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={addOnEnter}
        />
        <Button type="button" variant="outline" className="h-11" onClick={add}>
          Add
        </Button>
      </div>
      <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-soft">
        {hint}
      </p>
      {values.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label={label}>
          {values.map((value) => (
            <li
              key={value}
              className="flex items-center gap-1 rounded-full border border-line bg-paper py-1 pr-1 pl-3"
            >
              {value}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="size-8 rounded-full"
                aria-label={`Remove ${value}`}
                onClick={() => onChange(values.filter((item) => item !== value))}
              >
                <XIcon aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
