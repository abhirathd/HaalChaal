import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { landingData } from "../landing-data";
import { SampleCallPlayer } from "./SampleCallPlayer";

interface SampleCallDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/** Aai's real seed call, played as text one turn at a time. There is no audio. */
export function SampleCallDialog({ isOpen, onOpenChange }: SampleCallDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        data-lenis-prevent
        className="max-h-[90vh] gap-5 overflow-y-auto rounded-panel bg-paper sm:max-w-xl"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl leading-snug font-bold">
            A sample call
          </DialogTitle>
          <DialogDescription>
            {landingData.addressAs}&apos;s morning call, 8:05 am in Thane. Words only, no audio.
          </DialogDescription>
        </DialogHeader>
        <SampleCallPlayer />
      </DialogContent>
    </Dialog>
  );
}
