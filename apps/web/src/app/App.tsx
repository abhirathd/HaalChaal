import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { useState } from "react";
import { RouterProvider } from "react-router";
import { Toaster } from "@/components/ui/sonner";
import { ApiRequestError } from "@/lib/api/client";
import { clearSessionToken } from "@/lib/session";
import { router } from "./router";

/** Any 401 means the session is over; RequireSession then sends the reader to sign in. */
function endSessionOnUnauthorized(error: Error): void {
  if (error instanceof ApiRequestError && error.code === "UNAUTHORIZED") clearSessionToken();
}

/** Retry network blips and server errors once; a 4xx answer will not change on retry. */
function retryOnce(failureCount: number, error: Error): boolean {
  const isClientError =
    error instanceof ApiRequestError && error.status >= 400 && error.status < 500;
  return !isClientError && failureCount < 1;
}

export function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({ onError: endSessionOnUnauthorized }),
        mutationCache: new MutationCache({ onError: endSessionOnUnauthorized }),
        defaultOptions: {
          queries: { staleTime: 30_000, retry: retryOnce, refetchOnWindowFocus: true },
        },
      }),
  );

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
