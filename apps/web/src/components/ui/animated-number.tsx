// Restyled to HaalChaal tokens from Motion Primitives.
"use client";
import { cn } from "@/lib/utils";
import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
  type SpringOptions,
} from "motion/react";
import { useEffect, useMemo } from "react";

export type AnimatedNumberProps = {
  value: number;
  className?: string;
  springOptions?: SpringOptions;
  as?: React.ElementType;
};

export function AnimatedNumber({
  value,
  className,
  springOptions,
  as = "span",
}: AnimatedNumberProps) {
  const MotionComponent = useMemo(() => motion.create(as), [as]);

  const reduceMotion = useReducedMotion();
  const spring = useSpring(value, springOptions);
  const display = useTransform(spring, (current) => Math.round(current).toLocaleString());

  useEffect(() => {
    if (reduceMotion) spring.jump(value);
    else spring.set(value);
  }, [spring, value, reduceMotion]);

  return <MotionComponent className={cn("tabular-nums", className)}>{display}</MotionComponent>;
}
