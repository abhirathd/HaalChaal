import type { Parent, UpdateParentBody } from "@haalchaal/contracts";

export type FeatureKey = keyof Parent["features"] | "transcriptsVisible";

export const FEATURE_ROWS: readonly { key: FeatureKey; label: string; description: string }[] = [
  {
    key: "affirmations",
    label: "Affirmations",
    description: "Maya ends the call with a kind word or a short blessing.",
  },
  {
    key: "moodRemedies",
    label: "Mood remedies",
    description: "When she sounds low, Maya suggests a small thing to try, like a walk or a song.",
  },
  {
    key: "whatsapp",
    label: "WhatsApp",
    description: "Maya can also send her reminders on WhatsApp. Messages use your credit.",
  },
  {
    key: "transcriptsVisible",
    label: "Show transcripts",
    description: "Show what was said on each call. Turn this off to keep her words private.",
  },
];

export const featureValue = (parent: Parent, key: FeatureKey): boolean =>
  key === "transcriptsVisible" ? parent.transcriptsVisible : parent.features[key];

export function featureBody(parent: Parent, key: FeatureKey, value: boolean): UpdateParentBody {
  if (key === "transcriptsVisible") return { transcriptsVisible: value };
  return { features: { ...parent.features, [key]: value } };
}
