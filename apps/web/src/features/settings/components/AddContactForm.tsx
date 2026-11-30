import type { EmergencyContact } from "@haalchaal/contracts";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emptyContactDraft, validateContact, type ContactDraft } from "../logic/contacts";
import { FormField } from "./FormField";

interface AddContactFormProps {
  contacts: EmergencyContact[];
  isSaving: boolean;
  /** Called with a valid draft; `onSaved` clears the form once the save has gone through. */
  onAdd: (draft: ContactDraft, onSaved: () => void) => void;
}

const isSameDraft = (first: ContactDraft, second: ContactDraft) =>
  first.name === second.name && first.relation === second.relation && first.phone === second.phone;

/** Name, relation and phone for one more person to tell about urgent alerts. */
export function AddContactForm({ contacts, isSaving, onAdd }: AddContactFormProps) {
  const [draft, setDraft] = useState<ContactDraft>(emptyContactDraft);
  const [showErrors, setShowErrors] = useState(false);
  const errors = showErrors ? validateContact(draft, contacts) : {};
  const change = (patch: Partial<ContactDraft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  function submit(event: FormEvent) {
    event.preventDefault();
    setShowErrors(true);
    if (Object.keys(validateContact(draft, contacts)).length > 0) return;
    const submitted = draft;
    onAdd(submitted, () => {
      // Edits typed while the save was pending are kept.
      setDraft((current) => (isSameDraft(current, submitted) ? emptyContactDraft : current));
      setShowErrors(false);
    });
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
      <h3 className="text-lg font-bold">Add someone</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="contact-name" label="Name" error={errors.name}>
          {(control) => (
            <Input
              {...control}
              className="h-11"
              value={draft.name}
              onChange={(event) => change({ name: event.target.value })}
            />
          )}
        </FormField>
        <FormField
          id="contact-relation"
          label="How they know her"
          hint="For example neighbour or niece."
          error={errors.relation}
        >
          {(control) => (
            <Input
              {...control}
              className="h-11"
              value={draft.relation}
              onChange={(event) => change({ relation: event.target.value })}
            />
          )}
        </FormField>
      </div>
      <FormField id="contact-phone" label="Phone number" error={errors.phone}>
        {(control) => (
          <Input
            {...control}
            type="tel"
            className="h-11 max-w-xs"
            value={draft.phone}
            onChange={(event) => change({ phone: event.target.value })}
          />
        )}
      </FormField>
      <Button type="submit" variant="outline" className="h-11" disabled={isSaving}>
        Add contact
      </Button>
    </form>
  );
}
