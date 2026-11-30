// Restyled to HaalChaal tokens from Animate UI.
"use client";

import * as React from "react";
import {
  motion,
  type HTMLMotionProps,
  type LegacyAnimationControls,
  type TargetAndTransition,
  type Transition,
} from "motion/react";

import { useAutoHeight } from "@/hooks/use-auto-height";
import { Slot, type WithAsChild } from "@/components/animate-ui/primitives/animate/slot";

type AutoHeightProps = WithAsChild<
  {
    children: React.ReactNode;
    deps?: React.DependencyList;
    animate?: TargetAndTransition | LegacyAnimationControls;
    transition?: Transition;
  } & Omit<HTMLMotionProps<"div">, "animate">
>;

function AutoHeight({
  children,
  deps = [],
  transition = {
    type: "spring",
    stiffness: 300,
    damping: 30,
    bounce: 0,
    restDelta: 0.01,
  },
  style,
  animate,
  asChild = false,
  ...props
}: AutoHeightProps) {
  const { ref, height } = useAutoHeight<HTMLDivElement>(deps);

  const animatedProps = {
    style: { overflow: "hidden", ...style },
    animate: { height, ...animate },
    transition,
    ...props,
  };

  if (asChild && React.isValidElement<{ children?: React.ReactNode }>(children)) {
    // The supplied element stays the outer host; only its contents are measured.
    const host = React.cloneElement(
      children,
      undefined,
      <div ref={ref}>{children.props.children}</div>,
    );
    return <Slot {...animatedProps}>{host}</Slot>;
  }

  return (
    <motion.div {...animatedProps}>
      <div ref={ref}>{children}</div>
    </motion.div>
  );
}

export { AutoHeight, type AutoHeightProps };
