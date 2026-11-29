import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiMutation, useApiQuery } from "@/lib/api/hooks";
import { formatDate } from "@/lib/format";
import { CallStatusLine } from "./components/CallStatusLine";
import { MealList } from "./components/MealList";
import { MoodNote } from "./components/MoodNote";
import { PillBox } from "./components/PillBox";

export function TodayPage() {
  const parentId = useParentId();
  const request = { params: { parentId } };
  const today = useApiQuery("today.get", request);
  const parent = useApiQuery("parents.get", request);
  const startCall = useApiMutation("calls.start", { invalidates: ["today.get", "calls.list"] });

  if (today.isPending) return <TodaySkeleton />;
  if (today.isError) {
    return (
      <div role="alert" className="max-w-prose space-y-3">
        <h1 className="text-2xl font-bold">Today could not load</h1>
        <p className="text-ink-soft">{today.error.message}</p>
        <Button onClick={() => void today.refetch()}>Try again</Button>
      </div>
    );
  }

  const snapshot = today.data;
  const addressAs = parent.data?.addressAs ?? "her";
  const aiName = parent.data?.persona.name ?? "The helper";

  return (
    <article className="space-y-10">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-ink-soft">{formatDate(snapshot.date)}</p>
          <Button
            onClick={() => startCall.mutate(request)}
            disabled={startCall.isPending || snapshot.call.status === "in_progress"}
          >
            {startCall.isPending ? "Calling…" : `Call ${addressAs} now`}
          </Button>
        </div>
        <h1 className="max-w-[24ch] text-3xl leading-tight font-bold md:text-[2.6rem]">
          {snapshot.headline}
        </h1>
        <CallStatusLine call={snapshot.call} aiName={aiName} />
        {startCall.isSuccess && (
          <p role="status" className="text-tulsi">
            Call placed. Her phone should ring within a minute.
          </p>
        )}
      </header>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="medicines-heading" className="space-y-3">
          <h2 id="medicines-heading" className="text-xl font-bold">
            Medicines
          </h2>
          <PillBox medicines={snapshot.medicines} />
        </section>
        <MoodNote
          mood={snapshot.mood}
          familyMessage={snapshot.familyMessage}
          addressAs={addressAs}
          aiName={aiName}
        />
      </div>

      <section aria-labelledby="meals-heading" className="max-w-2xl space-y-1">
        <h2 id="meals-heading" className="text-xl font-bold">
          Food
        </h2>
        <MealList meals={snapshot.meals} />
        {snapshot.symptoms.map((symptom) => (
          <p key={symptom.detail} className="pt-2 text-ink-soft">
            She mentioned: {symptom.detail.toLowerCase()}.
          </p>
        ))}
      </section>

      {snapshot.openAlertCount > 0 && (
        <p>
          <Link
            to="../alerts"
            relative="path"
            className="font-medium text-neel underline underline-offset-4"
          >
            {snapshot.openAlertCount === 1
              ? "1 alert needs a look"
              : `${snapshot.openAlertCount} alerts need a look`}
          </Link>
        </p>
      )}
    </article>
  );
}

function TodaySkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading today">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="h-12 w-full max-w-xl" />
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    </div>
  );
}
