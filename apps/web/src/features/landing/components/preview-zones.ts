export const PREVIEW_ZONES = [
  {
    id: "status",
    caption: "The status pill says whether she picked up, and for how long.",
  },
  {
    id: "headline",
    caption: "One sentence for the whole morning, in plain words.",
  },
  {
    id: "her-day",
    caption: "Her day: tablets and meals, with what was taken and what is still to come.",
  },
  {
    id: "alerts",
    caption: "Two things that need a look, each with a kind next step.",
  },
] as const;

export type PreviewZoneId = (typeof PREVIEW_ZONES)[number]["id"];
