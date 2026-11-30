import { toast } from "sonner";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation } from "@/lib/api/hooks";
import { playClick } from "@/lib/sound";

/**
 * "Call now": asks for the call and says so once. The call itself is not followed, since
 * HollrAI gives no live status; it shows up on the board and in the call log when it is over.
 */
export function useCallNow(parentId: string, addressAs: string) {
  const start = useApiMutation("calls.start", {
    onSuccess: () => toast.success(`Calling ${addressAs}. The phone should ring in a moment.`),
    onError: (error) => toast.error(describeApiError(error)),
  });

  const callNow = () => {
    playClick();
    start.mutate({ params: { parentId } });
  };

  return {
    callNow,
    isStarting: start.isPending,
    buttonLabel: start.isPending ? "Starting the call" : `Call ${addressAs} now`,
  };
}
