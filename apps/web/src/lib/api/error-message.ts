import { ApiRequestError } from "./client";
import { apiConfig } from "./config";

/** One plain sentence telling a worried reader what to do after a request fails. */
export function describeApiError(error: unknown): string {
  if (!(error instanceof ApiRequestError)) return "Something went wrong. Try again.";
  switch (error.code) {
    case "NETWORK":
      // On a developer's machine the cause is almost never the internet connection.
      return apiConfig.isLocal
        ? "The HaalChaal server on this computer is not answering. Start it with “pnpm dev”, check its terminal for errors, then try again."
        : "We could not reach HaalChaal. Check your internet connection and try again.";
    case "UNAUTHORIZED":
      return "Your session has ended. Sign in again to continue.";
    case "NOT_FOUND":
      return "We could not find this. It may have been removed. Go back and try again.";
    case "CONFLICT":
    case "BAD_REQUEST":
      return error.message;
    case "NOT_IMPLEMENTED":
      return "This part of HaalChaal is not ready yet. Try again later.";
    case "INTERNAL":
      // The server's own sentence names the setting to fix, which only a developer can act on.
      return apiConfig.isLocal
        ? error.message
        : "Something went wrong on our side. Try again in a minute.";
  }
}
