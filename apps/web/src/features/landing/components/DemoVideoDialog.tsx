import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DEMO_VIDEO, demoVideoEmbedUrl } from "../demo-video";

interface DemoVideoDialogProps {
  /** Where to start, in seconds; null keeps the dialog closed. */
  startSeconds: number | null;
  onClose: () => void;
}

/**
 * The demo video in a dialog. The player only exists while the dialog is open, so closing it
 * stops the video and nothing from YouTube loads until someone asks for it.
 */
export function DemoVideoDialog({ startSeconds, onClose }: DemoVideoDialogProps) {
  const isOpen = startSeconds !== null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent
        data-lenis-prevent
        className="gap-4 rounded-panel bg-paper p-4 sm:max-w-4xl md:p-6"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl leading-snug font-bold">
            Watch the demo
          </DialogTitle>
          <DialogDescription>
            Maya calls Aai in Marathi, and Rohan reads how her morning went.
          </DialogDescription>
        </DialogHeader>
        {isOpen ? (
          <div className="aspect-video w-full overflow-hidden rounded-card bg-ink">
            <iframe
              className="h-full w-full"
              src={demoVideoEmbedUrl(startSeconds)}
              title={DEMO_VIDEO.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
