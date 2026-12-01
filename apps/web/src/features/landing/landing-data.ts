import type { Alert, Story } from "@haalchaal/contracts";
import { createSunitaFixtures } from "@haalchaal/contracts/fixtures";
import { durationLabel } from "./landing-format";

const fixtures = createSunitaFixtures(new Date());
const [morningCall] = fixtures.callDetails;

/** A third memory for the landing page; the demo account has two. */
const childhoodStory: Story = {
  id: "sto_school",
  topic: "Walking to school in Nashik",
  text: "She walked two miles to school with her cousins, past the Godavari ghats, carrying a slate and a tiffin of bhakri.",
  people: ["Her cousins"],
  places: ["Nashik", "Godavari"],
  year: 1960,
  createdAt: fixtures.stories[0]?.createdAt ?? new Date().toISOString(),
};

const openAlerts: Alert[] = fixtures.alerts.filter((alert) => alert.status === "open");

/** Everything the landing page shows about Aai, taken from the same seed data as the demo. */
export const landingData = {
  persona: fixtures.parent.persona.name,
  parentName: fixtures.parent.name,
  addressAs: fixtures.parent.addressAs,
  adminName: fixtures.parent.admin.name,
  snapshot: fixtures.todaySnapshot,
  headline: fixtures.todaySnapshot.headline,
  callLength: durationLabel(fixtures.todaySnapshot.call.durationSeconds ?? 0),
  transcript: morningCall?.transcript ?? [],
  alerts: fixtures.alerts,
  previewAlerts: openAlerts.slice(0, 2),
  stories: [...fixtures.stories, childhoodStory],
};
