import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "./FormField";

interface ListEditorProps {
  id: string;
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  /** "time" shows a time picker and keeps the list in clock order. */
  inputType?: "text" | "time";
  /** What one entry is called in messages: "time", "rule". */
  itemNoun: string;
  addLabel: string;
  emptyText: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  formatItem?: (item: string) => string;
}

/** A list the reader adds to and removes from, one entry at a time. */
export function ListEditor({
  id,
  label,
  items,
  onChange,
  inputType = "text",
  itemNoun,
  addLabel,
  emptyText,
  hint,
  error,
  placeholder,
  formatItem = (item) => item,
}: ListEditorProps) {
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState<string | undefined>();

  function addDraft() {
    const entry = draft.trim();
    if (entry.length === 0) return setDraftError(`Enter a ${itemNoun} first.`);
    if (items.includes(entry)) return setDraftError(`That ${itemNoun} is already in the list.`);
    const next = [...items, entry];
    onChange(inputType === "time" ? next.sort() : next);
    setDraft("");
    setDraftError(undefined);
  }

  return (
    <FormField id={id} label={label} hint={hint} error={draftError ?? error}>
      {(control) => (
        <div className="space-y-3">
          {items.length === 0 ? (
            <p className="text-ink-soft">{emptyText}</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {items.map((item) => (
                <li
                  key={item}
                  className="flex min-h-11 items-center gap-1 rounded-full border border-line bg-paper pr-1 pl-4"
                >
                  <span>{formatItem(item)}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-11 rounded-full"
                    aria-label={`Remove ${formatItem(item)}`}
                    onClick={() => onChange(items.filter((other) => other !== item))}
                  >
                    <X aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-2">
            <Input
              {...control}
              type={inputType}
              value={draft}
              placeholder={placeholder}
              className="h-11 max-w-xs"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                addDraft();
              }}
            />
            <Button type="button" variant="outline" className="h-11" onClick={addDraft}>
              {addLabel}
            </Button>
          </div>
        </div>
      )}
    </FormField>
  );
}
