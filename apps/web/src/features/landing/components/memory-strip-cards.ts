import { CALL_STEPS } from "../landing-content";
import { landingData } from "../landing-data";

export interface MemoryStripCard {
  id: string;
  kind: "story" | "said";
  /** A year for stories, or who said it and in which language. */
  label: string;
  title: string;
  text: string;
  lang: string;
}

const storyCards: MemoryStripCard[] = landingData.stories.map((story) => ({
  id: story.id,
  kind: "story",
  label: story.year ? String(story.year) : "Every year",
  title: story.topic,
  text: story.text,
  lang: "en",
}));

const SAID_STEP_IDS = ["greeting", "meals", "mood", "recap"];

const saidCards: MemoryStripCard[] = CALL_STEPS.filter((step) =>
  SAID_STEP_IDS.includes(step.id),
).map((step) => ({
  id: `said-${step.id}`,
  kind: "said",
  label: `${step.speaker}, in ${step.language}`,
  title: step.title,
  text: step.line,
  lang: step.lang,
}));

/** Stories she told and lines from this morning's call, interleaved for the drifting strip. */
export const MEMORY_STRIP_CARDS: MemoryStripCard[] = storyCards
  .flatMap((story, index) => {
    const said = saidCards[index];
    return said ? [story, said] : [story];
  })
  .concat(saidCards.slice(storyCards.length));
