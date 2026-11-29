import type { UpdateParentBody } from "@haalchaal/contracts";
import { toast } from "sonner";
import { useApiMutation } from "@/lib/api/hooks";
import { describeApiError } from "@/lib/api/error-message";

interface SaveOptions {
  /** Runs once the save has gone through. */
  onSaved?: () => void;
  /** Runs when the save finished, whether it worked or not. */
  onSettled?: () => void;
}

/** Saves part of the parent's profile and gives one toast: "Profile saved." or what went wrong. */
export function useUpdateParent(parentId: string) {
  const mutation = useApiMutation("parents.update", {
    invalidates: ["parents.get", "parents.list", "today.get"],
    onError: (error) => {
      toast.error(describeApiError(error));
    },
  });

  function save(body: UpdateParentBody, message: string, options: SaveOptions = {}) {
    mutation.mutate(
      { params: { parentId }, body },
      {
        onSuccess: () => {
          toast.success(message);
          options.onSaved?.();
        },
        onSettled: options.onSettled,
      },
    );
  }

  return { save, isSaving: mutation.isPending };
}
