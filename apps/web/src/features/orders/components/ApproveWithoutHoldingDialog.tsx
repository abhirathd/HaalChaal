import { useState } from "react";
import { playClick } from "@/lib/sound";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ApproveWithoutHoldingDialogProps {
  /** "Metformin and 1 more", shown so the reader knows what they are approving. */
  summary: string;
  amountText: string;
  onApprove: () => void;
  disabled?: boolean;
}

/** A plain confirm step for anyone who cannot press and hold. */
export function ApproveWithoutHoldingDialog({
  summary,
  amountText,
  onApprove,
  disabled = false,
}: ApproveWithoutHoldingDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="link"
          className="min-h-11 rounded-control"
          disabled={disabled}
        >
          Approve without holding
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Approve this order?</DialogTitle>
          <DialogDescription>
            {summary} for {amountText}. It will be placed straight away.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="min-h-11 rounded-control">
              Not yet
            </Button>
          </DialogClose>
          <Button
            className="min-h-11 rounded-control"
            onClick={() => {
              playClick();
              setIsOpen(false);
              onApprove();
            }}
          >
            Approve order
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
