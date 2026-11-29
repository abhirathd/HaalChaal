import type { OrderSettings, OrderSettingsBody } from "@haalchaal/contracts";

type OrderMode = OrderSettings["mode"];
type OrderCategory = OrderSettings["categories"][number];

export interface OrderingForm {
  mode: OrderMode;
  bufferMinutes: string;
  weeklyLimitRupees: string;
  categories: OrderCategory[];
  restrictions: string[];
}

export type OrderingErrors = Partial<
  Record<"bufferMinutes" | "weeklyLimitRupees" | "categories", string>
>;

export const ORDER_CATEGORIES: readonly { value: OrderCategory; label: string }[] = [
  { value: "medicines", label: "Medicines" },
  { value: "food", label: "Food" },
  { value: "groceries", label: "Groceries" },
];

export const paiseToRupeesText = (paise: number): string =>
  paise % 100 === 0 ? String(paise / 100) : (paise / 100).toFixed(2);

export const orderingToForm = (settings: OrderSettings): OrderingForm => ({
  mode: settings.mode,
  bufferMinutes: String(settings.bufferMinutes),
  weeklyLimitRupees: paiseToRupeesText(settings.weeklyLimitPaise),
  categories: ORDER_CATEGORIES.map((category) => category.value).filter((value) =>
    settings.categories.includes(value),
  ),
  restrictions: settings.restrictions,
});

const DEFAULT_BUFFER_MINUTES = 10;

const isValidBuffer = (text: string) =>
  /^\d+$/.test(text.trim()) && Number(text) >= 1 && Number(text) <= 120;

const isValidRupees = (text: string) => /^\d+(\.\d{1,2})?$/.test(text.trim());

export function validateOrdering(form: OrderingForm): OrderingErrors {
  const errors: OrderingErrors = {};
  if (form.mode === "buffer" && !isValidBuffer(form.bufferMinutes)) {
    errors.bufferMinutes = "Choose a whole number of minutes from 1 to 120.";
  }
  if (!isValidRupees(form.weeklyLimitRupees)) {
    errors.weeklyLimitRupees = "Enter an amount in rupees, such as 2000 or 1500.50.";
  }
  if (form.categories.length === 0) errors.categories = "Choose at least one kind of order.";
  return errors;
}

/** Converts rupees to whole paise; falls back to the usual wait when the mode does not use it. */
export const orderingToBody = (form: OrderingForm): OrderSettingsBody => ({
  mode: form.mode,
  bufferMinutes: isValidBuffer(form.bufferMinutes)
    ? Number(form.bufferMinutes)
    : DEFAULT_BUFFER_MINUTES,
  weeklyLimitPaise: Math.round(Number(form.weeklyLimitRupees) * 100),
  categories: form.categories,
  restrictions: form.restrictions,
});
