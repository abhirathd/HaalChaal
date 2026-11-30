interface StoryTagsProps {
  title: string;
  items: string[];
}

/** People or places named in a story, as chips; renders nothing when empty. */
export function StoryTags({ title, items }: StoryTagsProps) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title} className="flex flex-wrap items-center gap-2">
      <h2 className="mr-1 text-sm font-semibold text-ink-soft">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item} className="rounded-control border border-line bg-wall px-3 py-1 text-sm">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
