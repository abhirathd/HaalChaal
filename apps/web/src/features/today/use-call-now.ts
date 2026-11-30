import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation } from "@/lib/api/hooks";
import { playClick } from "@/lib/sound";
import { useLiveCall } from "./use-live-call";

/**
 * "Call now" and the live call it starts: the call being followed, whether its sheet is open,
 * and what the call button should say.
 */
export function useCallNow(parentId: string, addressAs: string) {
  const [activeCallId, setActiveCallId] = useState<string | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [followedParentId, setFollowedParentId] = useState(parentId);
  const currentParentId = useRef(parentId);
  useEffect(() => {
    currentParentId.current = parentId;
  }, [parentId]);
  // The routes stay mounted when the parent changes: stop following the other parent's call.
  if (followedParentId !== parentId) {
    setFollowedParentId(parentId);
    setActiveCallId(null);
    setIsSheetOpen(false);
  }
  const live = useLiveCall(activeCallId);
  const start = useApiMutation("calls.start", {
    onSuccess: ({ callId }, request) => {
      // A call that began before a parent switch must not open on the new parent.
      if (request.params.parentId !== currentParentId.current) return;
      setActiveCallId(callId);
      setIsSheetOpen(true);
    },
    onError: (error) => toast.error(describeApiError(error)),
  });

  const isFollowing = activeCallId !== null && !live.isFinished;

  const callNow = () => {
    playClick();
    if (isFollowing) setIsSheetOpen(true);
    else start.mutate({ params: { parentId } });
  };

  const closeSheet = () => {
    setIsSheetOpen(false);
    if (live.isFinished) setActiveCallId(null);
  };

  const buttonLabel = isFollowing
    ? "Show the live call"
    : start.isPending
      ? "Starting the call"
      : `Call ${addressAs} now`;

  return {
    activeCallId,
    live,
    isSheetOpen,
    openSheet: () => setIsSheetOpen(true),
    closeSheet,
    callNow,
    isStarting: start.isPending,
    buttonLabel,
  };
}
