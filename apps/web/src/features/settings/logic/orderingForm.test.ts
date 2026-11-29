import { describe, expect, it } from "vitest";
import {
  orderingToBody,
  orderingToForm,
  paiseToRupeesText,
  validateOrdering,
  type OrderingForm,
} from "./orderingForm";

const form: OrderingForm = {
  mode: "buffer",
  bufferMinutes: "15",
  weeklyLimitRupees: "1500.50",
  categories: ["medicines"],
  restrictions: ["No sugary items"],
};

describe("ordering form", () => {
  it("converts rupees to whole paise", () => {
    expect(orderingToBody(form).weeklyLimitPaise).toBe(150050);
    expect(orderingToBody({ ...form, weeklyLimitRupees: "2000" }).weeklyLimitPaise).toBe(200000);
  });

  it("shows paise as rupees without needless decimals", () => {
    expect(paiseToRupeesText(200000)).toBe("2000");
    expect(paiseToRupeesText(150050)).toBe("1500.50");
  });

  it("round-trips the settings through the form", () => {
    const settings = { ...orderingToBody(form), parentId: "par_sunita" };
    expect(orderingToBody(orderingToForm(settings))).toEqual(orderingToBody(form));
  });

  it("checks the wait only in buffer mode", () => {
    const badBuffer = { ...form, bufferMinutes: "500" };
    expect(validateOrdering(badBuffer).bufferMinutes).toBeDefined();
    expect(validateOrdering({ ...badBuffer, mode: "auto" }).bufferMinutes).toBeUndefined();
  });

  it("needs a valid limit and at least one category", () => {
    const errors = validateOrdering({ ...form, weeklyLimitRupees: "abc", categories: [] });
    expect(errors.weeklyLimitRupees).toBeDefined();
    expect(errors.categories).toBeDefined();
  });
});
