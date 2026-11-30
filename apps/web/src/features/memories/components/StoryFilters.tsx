import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ALL_TOPICS, type TopicFilter } from "../lib/filter-stories";

const ALL_TOPICS_VALUE = "all-topics";
const TOPIC_PREFIX = "topic:";

// Radix Select rejects empty item values, so every topic, even a blank one, gets a prefix.
const toSelectValue = (topic: TopicFilter) =>
  topic.kind === "all" ? ALL_TOPICS_VALUE : `${TOPIC_PREFIX}${topic.name}`;

const fromSelectValue = (value: string): TopicFilter =>
  value.startsWith(TOPIC_PREFIX)
    ? { kind: "topic", name: value.slice(TOPIC_PREFIX.length) }
    : ALL_TOPICS;

interface StoryFiltersProps {
  query: string;
  onQueryChange: (query: string) => void;
  topic: TopicFilter;
  onTopicChange: (topic: TopicFilter) => void;
  topics: string[];
}

/** Search box and topic picker above the memory archive. */
export function StoryFilters({
  query,
  onQueryChange,
  topic,
  onTopicChange,
  topics,
}: StoryFiltersProps) {
  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="w-full max-w-sm space-y-1.5">
        <Label htmlFor="story-search">Search stories</Label>
        <Input
          id="story-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="A name, a place or a word"
          className="h-11 rounded-control"
        />
      </div>
      <div className="w-full max-w-60 space-y-1.5">
        <Label htmlFor="story-topic">Topic</Label>
        <Select
          value={toSelectValue(topic)}
          onValueChange={(value) => onTopicChange(fromSelectValue(value))}
        >
          <SelectTrigger id="story-topic" className="h-11 w-full rounded-control">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_TOPICS_VALUE}>All topics</SelectItem>
            {topics.map((name) => (
              <SelectItem key={name} value={`${TOPIC_PREFIX}${name}`}>
                {name === "" ? "No topic" : name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
