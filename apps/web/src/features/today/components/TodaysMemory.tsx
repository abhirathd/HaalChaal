import type { Story } from "@haalchaal/contracts";
import { StoryCards } from "@/components/ui/story-card";
import { useParentId } from "@/hooks/use-parent-id";
import { useTheme } from "@/hooks/use-theme";
import { formatDate } from "@/lib/format";
import { PanelError, PanelSkeleton, Panel } from "@/components/layout/Panel";

/**
 * A block-print stripe as an image URL. Story cards need an image, and a data URL cannot read
 * CSS variables, so the token colours are read here. Subscribing to the theme re-renders it
 * with the new colours when the reader switches between light and dark.
 */
function usePatternImage(): string {
  useTheme();
  const styles = getComputedStyle(document.documentElement);
  const ground = styles.getPropertyValue("--neel-soft").trim();
  const ink = styles.getPropertyValue("--neel").trim();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"><rect width="480" height="270" fill="${ground}"/><g fill="none" stroke="${ink}" stroke-opacity=".35" stroke-width="2">${Array.from({ length: 12 }, (_unused, row) => `<path d="M0 ${row * 24 + 12} q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0"/>`).join("")}</g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

interface TodaysMemoryProps {
  stories: Story[] | undefined;
  today: string | undefined;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

/** The newest story she told, linking to the memory archive. */
export function TodaysMemory({ stories, today, isError, error, onRetry }: TodaysMemoryProps) {
  const parentId = useParentId();
  const image = usePatternImage();
  const newest = [...(stories ?? [])].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  )[0];
  const isToday = newest !== undefined && newest.createdAt.slice(0, 10) === today;

  return (
    <Panel title={isToday ? "Today's memory" : "A recent memory"} className="flex flex-1 flex-col">
      {isError ? (
        <PanelError error={error} onRetry={onRetry} />
      ) : !stories ? (
        <PanelSkeleton label="Loading memories" lines={2} />
      ) : !newest ? (
        <p className="text-ink-soft">Stories she tells on calls will appear here.</p>
      ) : (
        <StoryCards
          title=""
          // The card grows to the bottom of the column, so the row has no hole beside Her day.
          className="flex flex-1 flex-col"
          trackClassName="h-auto min-h-[220px] flex-1 sm:h-auto lg:h-auto"
          cards={[
            {
              id: newest.id,
              title: newest.topic,
              description:
                [newest.places[0], newest.year].filter(Boolean).join(", ") ||
                formatDate(newest.createdAt.slice(0, 10)),
              image,
              imageAlt: "",
              // Absolute: the card renders a plain <a>, and a relative path would drop the parent id.
              href: `/p/${parentId}/memories/${newest.id}`,
              ctaLabel: "Read the story",
            },
          ]}
        />
      )}
    </Panel>
  );
}
