import type { Session } from "@haalchaal/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useSyncExternalStore } from "react";
import { useNavigate } from "react-router";
import { apiKey } from "@/lib/api/hooks";
import {
  clearSessionToken,
  getSessionToken,
  saveSessionToken,
  subscribeToSession,
} from "@/lib/session";

/** The current session token; re-renders on sign-in and sign-out, also from other tabs. */
export function useSessionToken(): string | null {
  return useSyncExternalStore(subscribeToSession, getSessionToken, () => null);
}

/** Call with the result of sign-in or sign-up. Drops data cached for anyone signed in before. */
export function useStartSession(): (session: Session) => void {
  const queryClient = useQueryClient();
  return useCallback(
    (session: Session) => {
      queryClient.clear();
      saveSessionToken(session.token);
      queryClient.setQueryData(apiKey("auth.me", {}), session.admin);
    },
    [queryClient],
  );
}

/** Signs out on this device and returns to the sign-in page. */
export function useSignOut(): () => void {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useCallback(() => {
    clearSessionToken();
    queryClient.clear();
    void navigate("/sign-in", { replace: true });
  }, [queryClient, navigate]);
}
