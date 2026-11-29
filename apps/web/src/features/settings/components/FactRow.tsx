import type { ParentFact } from "@haalchaal/contracts";
import { Check, Pencil, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FactRowProps {
  fact: ParentFact;
  isSaving: boolean;
  onConfirm: () => void;
  /** Saves the corrected value; `onSaved` closes the editor once it has gone through. */
  onEdit: (value: string, onSaved: () => void) => void;
  onDelete: () => void;
}

/** One learned fact with Confirm, Edit and Delete. Editing happens in place. */
export function FactRow({ fact, isSaving, onConfirm, onEdit, onDelete }: FactRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(fact.value);
  const inputId = `fact-${fact.id}`;

  function submit(event: FormEvent) {
    event.preventDefault();
    const corrected = value.trim();
    if (corrected.length === 0) return;
    onEdit(corrected, () => setIsEditing(false));
  }

  if (isEditing) {
    return (
      <li className="p-4">
        <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
          <div className="min-w-48 flex-1 space-y-1.5">
            <Label htmlFor={inputId} className="text-base">
              {fact.key}
            </Label>
            <Input
              id={inputId}
              className="h-11"
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
          </div>
          <Button type="submit" className="h-11" disabled={isSaving || value.trim().length === 0}>
            Save fact
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11"
            onClick={() => {
              setValue(fact.value);
              setIsEditing(false);
            }}
          >
            Cancel
          </Button>
        </form>
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-start justify-between gap-3 p-4">
      <div className="space-y-1">
        <p className="flex flex-wrap items-center gap-2">
          <span className="text-ink-soft">{fact.key}</span>
          {!fact.confirmed && <Badge variant="attention">Not checked yet</Badge>}
        </p>
        <p className="text-lg font-semibold">{fact.value}</p>
      </div>
      <div className="flex flex-wrap gap-1">
        {!fact.confirmed && (
          <Button
            variant="outline"
            className="h-11"
            disabled={isSaving}
            aria-label={`Confirm ${fact.key}: ${fact.value}`}
            onClick={onConfirm}
          >
            <Check aria-hidden />
            Confirm
          </Button>
        )}
        <Button
          variant="ghost"
          className="h-11"
          aria-label={`Edit ${fact.key}`}
          onClick={() => setIsEditing(true)}
        >
          <Pencil aria-hidden />
          Edit
        </Button>
        <Button
          variant="ghost"
          className="h-11"
          aria-label={`Delete ${fact.key}`}
          onClick={onDelete}
        >
          <Trash2 aria-hidden />
          Delete
        </Button>
      </div>
    </li>
  );
}
