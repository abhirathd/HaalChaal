import { BookOpen } from "lucide-react";
import { useMemo, useState } from "react";
import { PageGrid } from "@/components/layout/PageGrid";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel, PanelError } from "@/components/layout/Panel";
import { StoryTileGrid } from "@/components/signature/StoryTileGrid";
import { EmptyState } from "@/components/states/EmptyState";
import { Button } from "@/components/ui/button";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiQuery } from "@/lib/api/hooks";
import { MemoriesSkeleton } from "./components/MemoriesSkeleton";
import { StoryFilters } from "./components/StoryFilters";
import { ALL_TOPICS, filterStories, topicsOf } from "./lib/filter-stories";

/** The memory archive: every story she has told, searchable, as a grid of tiles. */
export function MemoriesPage() {
  const parentId = useParentId();
  const request = { params: { parentId } };
  const stories = useApiQuery("stories.list", request);
  const parent = useApiQuery("parents.get", request);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState(ALL_TOPICS);

  const allStories = stories.data;
  const matches = useMemo(
    () => (allStories ? filterStories(allStories, query, topic) : []),
    [allStories, query, topic],
  );

  const personaName = parent.data?.persona.name ?? "Maya";
  const addressAs = parent.data?.addressAs ?? "she";
  const clearFilters = () => {
    setQuery("");
    setTopic(ALL_TOPICS);
  };

  if (stories.isPending) return <MemoriesSkeleton />;
  if (stories.isError) {
    return (
      <>
        <PageHeader title="Memories" />
        <PageGrid>
          <Panel title="Her stories" className="md:col-span-12">
            <PanelError error={stories.error} onRetry={() => void stories.refetch()} />
          </Panel>
        </PageGrid>
      </>
    );
  }

  if (stories.data.length === 0) {
    return (
      <>
        <PageHeader title="Memories" />
        <EmptyState
          icon={BookOpen}
          title="No stories yet"
          description={`${personaName} asks about her life on calls; the stories she tells appear here.`}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Memories"
        description={`Stories ${addressAs} has told ${personaName} on calls.`}
      />
      <PageGrid>
        <Panel title="Find a story" className="md:col-span-12">
          <StoryFilters
            query={query}
            onQueryChange={setQuery}
            topic={topic}
            onTopicChange={setTopic}
            topics={topicsOf(stories.data)}
          />
          <p aria-live="polite" className="mt-4 text-ink-soft">
            {matches.length === 1 ? "1 story" : `${matches.length} stories`}
          </p>
        </Panel>
        <div className="min-w-0 md:col-span-12">
          {matches.length === 0 ? (
            <div className="flex flex-wrap items-center gap-3 rounded-[14px] border border-dashed border-line p-6">
              <p>No story matches that search.</p>
              <Button variant="outline" className="min-h-11 rounded-[10px]" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          ) : (
            <StoryTileGrid
              stories={matches}
              storyHref={(story) => story.id}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            />
          )}
        </div>
      </PageGrid>
    </>
  );
}
