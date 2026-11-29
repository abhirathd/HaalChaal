import { Navigate } from "react-router";
import { LoadError } from "@/components/states/LoadError";
import { PageSkeleton } from "@/components/states/PageSkeleton";
import { useApiQuery } from "@/lib/api/hooks";

/** "/p": opens the first parent's Today, or the onboarding wizard when there is none yet. */
export function ParentHomeRedirect() {
  const parents = useApiQuery("parents.list", {});

  if (parents.isPending) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-10">
        <PageSkeleton label="Loading your parents" />
      </div>
    );
  }
  if (parents.isError) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-10">
        <LoadError
          title="Your parents could not load"
          error={parents.error}
          onRetry={() => void parents.refetch()}
        />
      </div>
    );
  }

  const [first] = parents.data;
  return <Navigate to={first ? `/p/${first.id}/today` : "/onboarding"} replace />;
}
