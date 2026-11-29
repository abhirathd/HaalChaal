import type { ReactNode } from "react";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface ChoiceCardProps {
  id: string;
  value: string;
  title: string;
  children?: ReactNode;
}

/** One option of a radio group, shown as a tappable card with a line of explanation. */
export function ChoiceCard({ id, value, title, children }: ChoiceCardProps) {
  return (
    <Label
      htmlFor={id}
      className="flex min-h-11 cursor-pointer items-start gap-3 rounded-[14px] border border-line bg-paper p-4 has-[[data-state=checked]]:border-neel"
    >
      <RadioGroupItem id={id} value={value} className="mt-1" />
      <span className="space-y-1">
        <span className="block font-medium">{title}</span>
        {children && <span className="block text-sm font-normal text-ink-soft">{children}</span>}
      </span>
    </Label>
  );
}
