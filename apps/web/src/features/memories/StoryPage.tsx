import { ArrowLeft, BookOpen } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Link, useParams } from "react-router";
import { PageGrid } from "@/components/layout/PageGrid";
import { PanelError, PanelSkeleton } from "@/components/layout/Panel";
import { EmptyState } from "@/components/states/EmptyState";
import { TextEffect } from "@/components/ui/text-effect";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiQuery } from "@/lib/api/hooks";
import { formatDate } from "@/lib/format";
import { StoryTags } from "./components/StoryTags";

const STORY_TEXT_CLASS = "font-display text-[1.25rem] leading-[1.8] md:text-[1.375rem]";
const PAPER_CLASS =
  "min-w-0 rounded-[20px] border border-line bg-paper paper-grain p-5 md:col-span-8 md:col-start-3 md:p-10";

const BackToMemories = () => (
  <Link
    to=".."
    relative="path"
    className="inline-flex min-h-11 items-center gap-2 rounded-[10px] text-neel underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <ArrowLeft aria-hidden className="size-4" />
    All memories
  </Link>
);

/** One story, told in her words: the text appears word by word once, on paper. */
export function StoryPage() {
  const parentId = useParentId();
  const { storyId } = useParams();
  const stories = useApiQuery("stories.list", { params: { parentId } });
  const prefersReducedMotion = useReducedMotion();

  if (stories.isPending) {
    return (
      <PageGrid>
        <div className={PAPER_CLASS}>
          <PanelSkeleton lines={6} label="Loading story" />
        </div>
      </PageGrid>
    );
  }
  if (stories.isError) {
    return (
      <PageGrid>
        <div className={PAPER_CLASS}>
          <PanelError error={stories.error} onRetry={() => void stories.refetch()} />
        </div>
      </PageGrid>
    );
  }

  const story = stories.data.find((candidate) => candidate.id === storyId);
  if (!story) {
    return (
      <EmptyState
        icon={BookOpen}
        title="We could not find that story"
        description="It may have been removed. Go back to the archive to pick another."
        action={<BackToMemories />}
      />
    );
  }

  const told = formatDate(story.createdAt.slice(0, 10));

  return (
    <PageGrid>
      <div className="md:col-span-8 md:col-start-3">
        <BackToMemories />
      </div>
      <article className={`${PAPER_CLASS} space-y-8`}>
        <header className="space-y-2">
          <h1 className="font-display text-[1.6rem] leading-tight font-bold md:text-[2rem]">
            {story.topic}
          </h1>
          <p className="text-ink-soft">
            {story.year ? `About ${story.year}. ` : ""}Told on {told}.
          </p>
        </header>
        <div className="max-w-[62ch]">
          {prefersReducedMotion ? (
            <p className={STORY_TEXT_CLASS}>{story.text}</p>
          ) : (
            <TextEffect per="word" preset="fade" as="p" className={STORY_TEXT_CLASS}>
              {story.text}
            </TextEffect>
          )}
        </div>
        <div className="space-y-3">
          <StoryTags title="People" items={story.people} />
          <StoryTags title="Places" items={story.places} />
        </div>
      </article>
    </PageGrid>
  );
}
