interface StoryTagsProps {
  title: string;
  items: string[];
}

/** A small titled list of people or places named in a story; renders nothing when empty. */
export function StoryTags({ title, items }: StoryTagsProps) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title} className="space-y-2">
      <h2 className="text-sm font-semibold text-ink-soft">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item} className="rounded-md border border-line bg-wall px-3 py-1 text-sm">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
