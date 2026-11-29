import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ALL_TOPICS } from "../lib/filter-stories";

interface StoryFiltersProps {
  query: string;
  onQueryChange: (query: string) => void;
  topic: string;
  onTopicChange: (topic: string) => void;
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
          className="h-11 rounded-[10px]"
        />
      </div>
      <div className="w-full max-w-60 space-y-1.5">
        <Label htmlFor="story-topic">Topic</Label>
        <Select value={topic} onValueChange={onTopicChange}>
          <SelectTrigger id="story-topic" className="h-11 w-full rounded-[10px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_TOPICS}>All topics</SelectItem>
            {topics.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
