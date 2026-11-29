import type { Parent } from "@haalchaal/contracts";
import { Trash2 } from "lucide-react";
import { PeopleShuffle } from "@/components/signature/PeopleShuffle";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/states/EmptyState";
import { AddContactForm } from "../components/AddContactForm";
import { SettingsSection } from "../components/SettingsSection";
import { useUpdateParent } from "../components/useUpdateParent";
import {
  setAlerted,
  toShufflePeople,
  withContact,
  withoutContact,
  type ContactDraft,
} from "../logic/contacts";

/** Choose who is called when something urgent happens, and add or remove people. */
export function UrgentAlertsSection({ parent }: { parent: Parent }) {
  const { save, isSaving } = useUpdateParent(parent.id);
  const contacts = parent.emergencyContacts;

  const addContact = (draft: ContactDraft, onSaved: () => void) =>
    save({ emergencyContacts: withContact(contacts, draft) }, `${draft.name.trim()} added.`, {
      onSaved,
    });

  return (
    <SettingsSection
      id="urgent-alerts"
      title="Who gets urgent alerts"
      description={`If something serious happens to ${parent.addressAs}, these people are told straight away. Tap a person to move them between the groups.`}
    >
      {contacts.length === 0 ? (
        <EmptyState
          title="No one is on the list yet"
          description="Add yourself and a neighbour or relative nearby, so someone is told quickly."
        />
      ) : (
        <div className="space-y-6">
          <PeopleShuffle
            people={toShufflePeople(contacts)}
            alertedLabel="Told straight away"
            notAlertedLabel="Not told"
            disabled={isSaving}
            onChange={(phone, alerted) =>
              save({ emergencyContacts: setAlerted(contacts, phone, alerted) }, "Alert list saved.")
            }
          />
          <ul className="max-w-xl divide-y divide-line rounded-[14px] border border-line bg-paper">
            {contacts.map((contact) => (
              <li key={contact.phone} className="flex items-center justify-between gap-3 p-3">
                <div>
                  <p className="font-semibold">{contact.name}</p>
                  <p className="text-ink-soft">
                    {contact.relation}, {contact.phone}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  className="h-11"
                  disabled={isSaving}
                  aria-label={`Remove ${contact.name}`}
                  onClick={() =>
                    save(
                      { emergencyContacts: withoutContact(contacts, contact.phone) },
                      `${contact.name} removed.`,
                    )
                  }
                >
                  <Trash2 aria-hidden />
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <AddContactForm contacts={contacts} isSaving={isSaving} onAdd={addContact} />
    </SettingsSection>
  );
}
