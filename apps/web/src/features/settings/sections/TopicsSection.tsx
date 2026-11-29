import type { Topic } from "@haalchaal/contracts";
import { MessageCircle, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/states/EmptyState";
import { LoadError } from "@/components/states/LoadError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation, useApiQuery } from "@/lib/api/hooks";
import { FormField } from "../components/FormField";
import { SectionSkeleton } from "../components/SectionSkeleton";
import { SettingsSection } from "../components/SettingsSection";

const describeAsked = (count: number): string => {
  if (count === 0) return "Not asked yet";
  return count === 1 ? "Asked once" : `Asked ${count} times`;
};

/** Parts of her life Maya asks about, such as her garden or her childhood. */
export function TopicsSection({ parentId }: { parentId: string }) {
  const query = useApiQuery("topics.list", { params: { parentId } });
  const [text, setText] = useState("");
  const [error, setError] = useState<string | undefined>();
  const onError = (failure: unknown) => toast.error(describeApiError(failure));
  const create = useApiMutation("topics.create", { invalidates: ["topics.list"], onError });
  const remove = useApiMutation("topics.delete", { invalidates: ["topics.list"], onError });

  function submit(event: FormEvent) {
    event.preventDefault();
    const topicText = text.trim();
    if (topicText.length === 0) return setError("Enter a topic first, such as her garden.");
    if (query.data?.some((topic) => topic.text.toLowerCase() === topicText.toLowerCase())) {
      return setError("This topic is already on the list.");
    }
    setError(undefined);
    create.mutate(
      { params: { parentId }, body: { text: topicText } },
      {
        onSuccess: () => {
          toast.success("Topic added.");
          setText("");
        },
      },
    );
  }

  const removeTopic = (topic: Topic) =>
    remove.mutate(
      { params: { topicId: topic.id } },
      { onSuccess: () => toast.success("Topic removed.") },
    );

  return (
    <SettingsSection
      id="topics"
      title="Topics"
      description="Things Maya can bring up in conversation. They give her something to talk about besides health."
    >
      {query.isPending && <SectionSkeleton label="Loading topics" />}
      {query.isError && (
        <LoadError
          title="Topics could not load"
          error={query.error}
          onRetry={() => void query.refetch()}
        />
      )}
      {query.data &&
        (query.data.length === 0 ? (
          <EmptyState
            icon={MessageCircle}
            title="No topics yet"
            description="Add something she enjoys talking about, like her childhood or her garden."
          />
        ) : (
          <ul className="max-w-xl divide-y divide-line rounded-lg border border-line bg-paper">
            {query.data.map((topic) => (
              <li key={topic.id} className="flex items-center justify-between gap-3 p-3">
                <div>
                  <p className="font-semibold">{topic.text}</p>
                  <p className="text-ink-soft">{describeAsked(topic.askedCount)}</p>
                </div>
                <Button
                  variant="ghost"
                  className="h-11"
                  disabled={remove.isPending}
                  aria-label={`Remove ${topic.text}`}
                  onClick={() => removeTopic(topic)}
                >
                  <Trash2 aria-hidden />
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        ))}
      <form onSubmit={submit} noValidate className="max-w-xl space-y-3">
        <FormField id="topic-text" label="New topic" error={error}>
          {(control) => (
            <div className="flex gap-2">
              <Input
                {...control}
                className="h-11"
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
              <Button type="submit" variant="outline" className="h-11" disabled={create.isPending}>
                Add topic
              </Button>
            </div>
          )}
        </FormField>
      </form>
    </SettingsSection>
  );
}
