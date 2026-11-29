import { ArrowLeft, BookOpen } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Link, useParams } from "react-router";
import { EmptyState } from "@/components/states/EmptyState";
import { LoadError } from "@/components/states/LoadError";
import { Skeleton } from "@/components/ui/skeleton";
import { TextEffect } from "@/components/ui/text-effect";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiQuery } from "@/lib/api/hooks";
import { formatDate } from "@/lib/format";
import { StoryTags } from "./components/StoryTags";

const BackToMemories = () => (
  <Link
    to=".."
    relative="path"
    className="inline-flex min-h-11 items-center gap-2 text-neel underline-offset-4 hover:underline"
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
      <div role="status" aria-busy="true" aria-label="Loading story" className="space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-64 w-full max-w-3xl" />
      </div>
    );
  }
  if (stories.isError) {
    return (
      <LoadError
        title="This story could not load"
        error={stories.error}
        onRetry={() => void stories.refetch()}
      />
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
    <div className="space-y-4">
      <BackToMemories />
      <article className="mx-auto max-w-3xl space-y-8 rounded-xl border border-line bg-paper paper-grain p-6 sm:p-10">
        <header className="space-y-2">
          <h1 className="font-display text-3xl leading-tight font-bold">{story.topic}</h1>
          <p className="text-ink-soft">
            {story.year ? `About ${story.year}. ` : ""}Told on {told}.
          </p>
        </header>
        {prefersReducedMotion ? (
          <p className="font-display text-xl leading-relaxed">{story.text}</p>
        ) : (
          <TextEffect
            per="word"
            preset="fade"
            as="p"
            className="font-display text-xl leading-relaxed"
          >
            {story.text}
          </TextEffect>
        )}
        <div className="grid gap-6 sm:grid-cols-2">
          <StoryTags title="People" items={story.people} />
          <StoryTags title="Places" items={story.places} />
        </div>
      </article>
    </div>
  );
}
