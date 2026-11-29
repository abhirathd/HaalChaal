import { describe, expect, it } from "vitest";
import { describeStock, emptyMedicineForm, medicineToBody, validateMedicine } from "./medicineForm";

const filledForm = {
  ...emptyMedicineForm,
  name: "Metformin",
  dose: "500 mg",
  times: ["08:00", "20:00"],
  stockUnits: "6",
};

describe("medicine form", () => {
  it("describes stock in days using one dose per time of day", () => {
    expect(describeStock(6, 2)).toBe("6 left, about 3 days");
    expect(describeStock(2, 2)).toBe("2 left, about 1 day");
    expect(describeStock(1, 2)).toBe("1 left, less than a day");
    expect(describeStock(0, 2)).toBe("None left");
  });

  it("sends no chemist when both chemist fields are empty", () => {
    expect(medicineToBody(filledForm).chemist).toBeNull();
  });

  it("asks for the chemist's number when only the name is given", () => {
    const errors = validateMedicine({ ...filledForm, chemistName: "Joshi Medicals" });
    expect(errors.chemistPhone).toBeDefined();
    expect(errors.chemistName).toBeUndefined();
  });

  it("needs a name, a dose, a time and a whole number of units", () => {
    expect(Object.keys(validateMedicine(emptyMedicineForm)).sort()).toEqual([
      "dose",
      "name",
      "stockUnits",
      "times",
    ]);
    expect(validateMedicine({ ...filledForm, stockUnits: "2.5" }).stockUnits).toBeDefined();
  });
});
