import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useParentId } from "@/hooks/use-parent-id";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation } from "@/lib/api/hooks";

interface ReplyDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  aiName: string;
  addressAs: string;
  /** "at the 7:30 pm call" or "on the next call". */
  whenDelivered: string;
}

/** Write a short reply; the helper says it to her at the start of the next call. */
export function ReplyDialog({
  isOpen,
  onOpenChange,
  aiName,
  addressAs,
  whenDelivered,
}: ReplyDialogProps) {
  const parentId = useParentId();
  const [draft, setDraft] = useState({ parentId, text: "" });
  // A draft belongs to the parent it was written for; the page stays mounted when parents switch.
  const text = draft.parentId === parentId ? draft.text : "";
  const setText = (next: string) => setDraft({ parentId, text: next });
  const send = useApiMutation("messages.create", {
    onSuccess: (_response, request) => {
      toast.success(`${aiName} will tell ${addressAs} ${whenDelivered}.`);
      // Keep anything typed while the message was sending.
      setDraft((current) =>
        current.parentId === request.params.parentId && current.text.trim() === request.body.text
          ? { parentId: current.parentId, text: "" }
          : current,
      );
      onOpenChange(false);
    },
    onError: (error) => toast.error(describeApiError(error)),
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-panel">
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (text.trim()) send.mutate({ params: { parentId }, body: { text: text.trim() } });
          }}
        >
          <DialogHeader>
            <DialogTitle>Reply through {aiName}</DialogTitle>
            <DialogDescription>
              {aiName} will say this to {addressAs} {whenDelivered}, in her language.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reply-text">Your message</Label>
            <Textarea
              id="reply-text"
              value={text}
              maxLength={500}
              onChange={(event) => setText(event.target.value)}
              placeholder="Tell Aai I am booking tickets for Diwali."
              className="min-h-28 rounded-control"
            />
          </div>
          <DialogFooter>
            <Button
              type="submit"
              className="min-h-11 rounded-control"
              disabled={!text.trim() || send.isPending}
            >
              {send.isPending ? "Sending…" : `Send to ${aiName}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
