import { ApiRequestError } from "./client";

/** One plain sentence telling a worried reader what to do after a request fails. */
export function describeApiError(error: unknown): string {
  if (!(error instanceof ApiRequestError)) return "Something went wrong. Try again.";
  switch (error.code) {
    case "NETWORK":
      return "We could not reach HaalChaal. Check your internet connection and try again.";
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
      return "Something went wrong on our side. Try again in a minute.";
  }
}
