import type { FactCategory, ParentFact } from "@haalchaal/contracts";

export const FACT_CATEGORIES: readonly { value: FactCategory; label: string }[] = [
  { value: "family", label: "Family" },
  { value: "routine", label: "Daily routine" },
  { value: "health", label: "Health" },
  { value: "likes", label: "Likes" },
  { value: "other", label: "Other" },
];

export interface FactGroup {
  category: FactCategory;
  label: string;
  facts: ParentFact[];
}

/** Groups facts by category, with the ones Maya is not sure about listed first in each group. */
export function groupFacts(facts: ParentFact[]): FactGroup[] {
  return FACT_CATEGORIES.map(({ value, label }) => ({
    category: value,
    label,
    facts: facts
      .filter((fact) => fact.category === value)
      .sort((first, second) => Number(first.confirmed) - Number(second.confirmed)),
  })).filter((group) => group.facts.length > 0);
}
