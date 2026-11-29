import type { OrderSettings } from "@haalchaal/contracts";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation } from "@/lib/api/hooks";
import { isFormEqual } from "../logic/form";
import {
  ORDER_CATEGORIES,
  orderingToBody,
  orderingToForm,
  validateOrdering,
  type OrderingForm,
} from "../logic/orderingForm";
import { FormField } from "./FormField";
import { ListEditor } from "./ListEditor";
import { OptionCheckboxGroup } from "./OptionCheckboxGroup";
import { OptionRadioGroup } from "./OptionRadioGroup";
import { SaveButton } from "./SaveButton";

const MODE_OPTIONS = [
  {
    value: "approve_each",
    label: "Approve each order",
    description: "Nothing is ordered until you say yes.",
  },
  {
    value: "buffer",
    label: "Order after a short wait",
    description: "Maya orders after the wait unless you cancel. You hear about it straight away.",
  },
  {
    value: "auto",
    label: "Order automatically",
    description:
      "Within the weekly limit and the kinds you allow, orders go through and you are told.",
  },
] as const;

/** The ordering rules form. Starts from the saved rules and saves them as a whole. */
export function OrderingRulesForm({
  parentId,
  settings,
}: {
  parentId: string;
  settings: OrderSettings;
}) {
  const [form, setForm] = useState<OrderingForm>(() => orderingToForm(settings));
  const [showErrors, setShowErrors] = useState(false);
  const update = useApiMutation("orderSettings.update", {
    invalidates: ["orderSettings.get", "orders.list"],
    onError: (error) => toast.error(describeApiError(error)),
  });
  const errors = showErrors ? validateOrdering(form) : {};
  const change = (patch: Partial<OrderingForm>) => setForm((current) => ({ ...current, ...patch }));

  function submit(event: FormEvent) {
    event.preventDefault();
    setShowErrors(true);
    if (Object.keys(validateOrdering(form)).length > 0) return;
    update.mutate(
      { params: { parentId }, body: orderingToBody(form) },
      { onSuccess: () => toast.success("Ordering rules saved.") },
    );
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
      <OptionRadioGroup
        legend="How orders are approved"
        idPrefix="ordering-mode"
        value={form.mode}
        options={MODE_OPTIONS}
        onChange={(mode) => change({ mode })}
      />
      {form.mode === "buffer" && (
        <FormField
          id="ordering-buffer"
          label="Wait before ordering, in minutes"
          hint="You can cancel during this time. Choose 1 to 120."
          error={errors.bufferMinutes}
        >
          {(control) => (
            <Input
              {...control}
              inputMode="numeric"
              className="h-11 max-w-32"
              value={form.bufferMinutes}
              onChange={(event) => change({ bufferMinutes: event.target.value })}
            />
          )}
        </FormField>
      )}
      <FormField
        id="ordering-limit"
        label="Weekly limit, in rupees"
        hint="Maya will not order more than this in a week."
        error={errors.weeklyLimitRupees}
      >
        {(control) => (
          <Input
            {...control}
            inputMode="decimal"
            className="h-11 max-w-40"
            value={form.weeklyLimitRupees}
            onChange={(event) => change({ weeklyLimitRupees: event.target.value })}
          />
        )}
      </FormField>
      <OptionCheckboxGroup
        legend="What Maya may order"
        idPrefix="ordering-category"
        selected={form.categories}
        options={ORDER_CATEGORIES}
        error={errors.categories}
        onChange={(categories) => change({ categories })}
      />
      <ListEditor
        id="ordering-restrictions"
        label="Rules for what she orders"
        hint="For example: no sugary items, because of diabetes."
        items={form.restrictions}
        itemNoun="rule"
        addLabel="Add rule"
        emptyText="No rules yet."
        onChange={(restrictions) => change({ restrictions })}
      />
      <SaveButton
        label="Save ordering rules"
        isDirty={!isFormEqual(form, orderingToForm(settings))}
        isSaving={update.isPending}
      />
    </form>
  );
}
