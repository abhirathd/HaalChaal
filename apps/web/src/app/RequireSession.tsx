import { Navigate, Outlet, useLocation } from "react-router";
import { LoadError } from "@/components/states/LoadError";
import { PageSkeleton } from "@/components/states/PageSkeleton";
import { useSessionToken } from "@/hooks/use-session";
import { useApiQuery } from "@/lib/api/hooks";

/** Layout route for everything behind sign-in. Checks the session once, then renders the page. */
export function RequireSession() {
  const token = useSessionToken();
  const { pathname, search } = useLocation();
  const me = useApiQuery("auth.me", {}, { enabled: token !== null });

  const signIn = `/sign-in?next=${encodeURIComponent(pathname + search)}`;
  if (token === null || me.error?.code === "UNAUTHORIZED") return <Navigate to={signIn} replace />;

  if (me.isPending) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-10">
        <PageSkeleton label="Checking your sign-in" />
      </div>
    );
  }
  if (me.isError) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-10">
        <LoadError
          title="We could not check your sign-in"
          error={me.error}
          onRetry={() => void me.refetch()}
        />
      </div>
    );
  }
  return <Outlet />;
}
