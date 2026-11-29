import { useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { AnimatedNumber } from "@/components/easyui/AnimatedNumber";
import { cn } from "@/lib/utils";

interface ScaleFigureProps {
  value: number;
  decimals?: number;
  unit: string;
  description: string;
  className?: string;
  numberClassName?: string;
}

/** A big number that counts up once, the first time it scrolls into view. */
export function ScaleFigure({
  value,
  decimals = 0,
  unit,
  description,
  className,
  numberClassName,
}: ScaleFigureProps) {
  const ref = useRef<HTMLDivElement>(null);
  const hasSeenIt = useInView(ref, { once: true, amount: 0.6 });
  const prefersReducedMotion = useReducedMotion();
  const shown = hasSeenIt || prefersReducedMotion ? value : 0;
  const readable = `${value.toFixed(decimals)} ${unit}`;

  return (
    <div ref={ref} className={cn("flex flex-col gap-1", className)}>
      <div className={cn("font-display font-bold text-neel", numberClassName)}>
        <span className="sr-only">{readable}</span>
        <span aria-hidden="true" className="inline-flex items-baseline gap-2">
          <AnimatedNumber value={shown} decimals={decimals} className="text-neel" />
          <span className="text-[0.45em]">{unit}</span>
        </span>
      </div>
      <p className="max-w-[28ch] text-ink-soft">{description}</p>
    </div>
  );
}
