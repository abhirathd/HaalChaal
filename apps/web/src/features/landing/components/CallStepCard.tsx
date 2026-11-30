import { cn } from "@/lib/utils";
import type { CallStep } from "../landing-content";

const LOGGED_TONE: Record<CallStep["tone"], string> = {
  tulsi: "bg-tulsi-soft text-tulsi",
  haldi: "bg-haldi-soft text-haldi-ink",
  neel: "bg-neel-soft text-neel",
};

interface CallStepCardProps {
  step: CallStep;
  position: number;
  total: number;
  className?: string;
}

/** One moment of a call: a real line from the seed call and what Maya writes down for the family. */
export function CallStepCard({ step, position, total, className }: CallStepCardProps) {
  return (
    <article className={cn("flex h-full flex-col justify-between gap-5", className)}>
      <div className="flex flex-col gap-2">
        <p className="text-base text-ink-soft">
          Step {position} of {total}
        </p>
        <h3 className="font-display text-2xl font-bold">{step.title}</h3>
      </div>
      <blockquote className="flex flex-col gap-1">
        <p lang={step.lang} className="font-display text-xl text-neel md:text-2xl">
          “{step.line}”
        </p>
        <footer className="text-base text-ink-soft">
          {step.speaker}, in {step.language}
        </footer>
      </blockquote>
      <p className={cn("w-fit max-w-full rounded-control px-3 py-2", LOGGED_TONE[step.tone])}>
        <span className="font-semibold">Logged:</span> {step.logged}
      </p>
    </article>
  );
}
