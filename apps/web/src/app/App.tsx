import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { useState } from "react";
import { RouterProvider } from "react-router";
import { Toaster } from "@/components/ui/sonner";
import { ApiRequestError } from "@/lib/api/client";
import { useSessionToken } from "@/hooks/use-session";
import { clearSessionToken, getSessionToken } from "@/lib/session";
import { router } from "./router";

/**
 * A 401 means the session is over; RequireSession then sends the reader to sign in. Only the
 * session the request was sent with counts, so a late failure cannot end a newer sign-in.
 */
function endSessionOnUnauthorized(error: Error): void {
  if (!(error instanceof ApiRequestError) || error.code !== "UNAUTHORIZED") return;
  if (error.sessionToken !== null && error.sessionToken === getSessionToken()) clearSessionToken();
}

/** Retry network blips and server errors once; a 4xx answer will not change on retry. */
function retryOnce(failureCount: number, error: Error): boolean {
  const isClientError =
    error instanceof ApiRequestError && error.status >= 400 && error.status < 500;
  return !isClientError && failureCount < 1;
}

function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({ onError: endSessionOnUnauthorized }),
    mutationCache: new MutationCache({ onError: endSessionOnUnauthorized }),
    defaultOptions: {
      queries: { staleTime: 30_000, retry: retryOnce, refetchOnWindowFocus: true },
    },
  });
}

export function App() {
  const sessionToken = useSessionToken();
  // A new cache for every session, including one started or ended in another tab, so one
  // account's private data is never shown to the next.
  const [scope, setScope] = useState(() => ({ sessionToken, queryClient: createQueryClient() }));
  let { queryClient } = scope;
  if (scope.sessionToken !== sessionToken) {
    queryClient = createQueryClient();
    setScope({ sessionToken, queryClient });
  }

  return (
    <QueryClientProvider client={queryClient}>
      {/* Every Motion animation honours the reader's reduced-motion setting. */}
      <MotionConfig reducedMotion="user">
        <RouterProvider router={router} />
        <Toaster />
      </MotionConfig>
    </QueryClientProvider>
  );
}
