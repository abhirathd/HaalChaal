import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface ReviewSectionProps {
  title: string;
  children: ReactNode;
  onEdit: () => void;
}

/** One block of the review: what was entered, in a sentence, with a way back to change it. */
export function ReviewSection({ title, children, onEdit }: ReviewSectionProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line py-4 last:border-b-0">
      <div className="space-y-1">
        <h3 className="font-display font-bold">{title}</h3>
        <div className="max-w-prose text-ink-soft">{children}</div>
      </div>
      <Button
        type="button"
        variant="link"
        className="h-11 shrink-0 px-2 text-neel"
        aria-label={`Edit ${title.toLowerCase()}`}
        onClick={onEdit}
      >
        Edit
      </Button>
    </div>
  );
}
