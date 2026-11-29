import { StoryTileGrid } from "@/components/signature/StoryTileGrid";
import { landingData } from "../landing-data";
import { HalftoneBand } from "./HalftoneBand";
import { SectionShell } from "./SectionShell";

/** The memory archive: stories Aai tells on calls, kept for the family. */
export function Memories() {
  return (
    <SectionShell
      id="memories"
      title="Memories she wants to keep"
      intro={`When ${landingData.addressAs} tells a story, ${landingData.persona} writes it down. Over the years it becomes a book the family can open.`}
    >
      <div className="md:col-span-12">
        <HalftoneBand />
      </div>
      <div className="md:col-span-12">
        <StoryTileGrid stories={landingData.stories} storyHref={() => "/sign-in"} />
      </div>
    </SectionShell>
  );
}
