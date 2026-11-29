import type { Medicine, MedicineInput } from "@haalchaal/contracts";
import { phoneError, requiredError } from "./form";

export interface MedicineForm {
  name: string;
  dose: string;
  times: string[];
  stockUnits: string;
  critical: boolean;
  chemistName: string;
  chemistPhone: string;
}

export type MedicineErrors = Partial<
  Record<"name" | "dose" | "times" | "stockUnits" | "chemistName" | "chemistPhone", string>
>;

export const emptyMedicineForm: MedicineForm = {
  name: "",
  dose: "",
  times: [],
  stockUnits: "",
  critical: false,
  chemistName: "",
  chemistPhone: "",
};

export const medicineToForm = (medicine: Medicine): MedicineForm => ({
  name: medicine.name,
  dose: medicine.dose,
  times: medicine.times,
  stockUnits: String(medicine.stockUnits),
  critical: medicine.critical,
  chemistName: medicine.chemist?.name ?? "",
  chemistPhone: medicine.chemist?.phone ?? "",
});

const hasChemist = (form: MedicineForm) =>
  form.chemistName.trim().length > 0 || form.chemistPhone.trim().length > 0;

export const medicineToBody = (form: MedicineForm): MedicineInput => ({
  name: form.name.trim(),
  dose: form.dose.trim(),
  times: form.times,
  stockUnits: Number(form.stockUnits),
  critical: form.critical,
  chemist: hasChemist(form)
    ? { name: form.chemistName.trim(), phone: form.chemistPhone.trim() }
    : null,
});

export function validateMedicine(form: MedicineForm): MedicineErrors {
  const errors: MedicineErrors = {};
  const name = requiredError(form.name, "the medicine name");
  const dose = requiredError(form.dose, "the dose, such as 500 mg");
  if (name) errors.name = name;
  if (dose) errors.dose = dose;
  if (form.times.length === 0) errors.times = "Add at least one time of day.";
  if (!/^\d+$/.test(form.stockUnits.trim())) {
    errors.stockUnits = "Enter how many are left at home, as a whole number.";
  }
  if (hasChemist(form)) {
    const chemistName = requiredError(form.chemistName, "the chemist's name");
    const chemistPhone = phoneError(form.chemistPhone);
    if (chemistName) errors.chemistName = chemistName;
    if (chemistPhone) errors.chemistPhone = chemistPhone;
  }
  return errors;
}

/** "6 left, about 3 days": one dose is taken at each time, so days left = stock / doses per day. */
export function describeStock(stockUnits: number, dosesPerDay: number): string {
  if (stockUnits === 0) return "None left";
  const days = Math.floor(stockUnits / Math.max(dosesPerDay, 1));
  if (days < 1) return `${stockUnits} left, less than a day`;
  return `${stockUnits} left, about ${days} ${days === 1 ? "day" : "days"}`;
}
