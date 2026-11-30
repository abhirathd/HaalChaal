// Restyled to HaalChaal tokens from Animate UI.
"use client";

import * as React from "react";
import { motion, isMotionComponent, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/utils";

type AnyProps = Record<string, unknown>;

type DOMMotionProps<T extends HTMLElement = HTMLElement> = Omit<
  HTMLMotionProps<keyof HTMLElementTagNameMap>,
  "ref"
> & { ref?: React.Ref<T> };

type WithAsChild<Base extends object> =
  | (Base & { asChild: true; children: React.ReactElement })
  | (Base & { asChild?: false | undefined });

type SlotProps<T extends HTMLElement = HTMLElement> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  children?: any;
} & DOMMotionProps<T>;

function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]): React.RefCallback<T> {
  return (node) => {
    const cleanups = refs.map((ref) => {
      if (!ref) return undefined;
      if (typeof ref === "function") {
        const cleanup = ref(node) as unknown;
        return typeof cleanup === "function" ? (cleanup as () => void) : () => ref(null);
      }
      (ref as React.RefObject<T | null>).current = node;
      return () => {
        (ref as React.RefObject<T | null>).current = null;
      };
    });
    return () => cleanups.forEach((cleanup) => cleanup?.());
  };
}

function mergeProps<T extends HTMLElement>(
  childProps: AnyProps,
  slotProps: DOMMotionProps<T>,
): AnyProps {
  const merged: AnyProps = { ...childProps, ...slotProps };

  if (childProps.className || slotProps.className) {
    merged.className = cn(childProps.className as string, slotProps.className as string);
  }

  if (childProps.style || slotProps.style) {
    merged.style = {
      ...(childProps.style as React.CSSProperties),
      ...(slotProps.style as React.CSSProperties),
    };
  }

  return merged;
}

function SlotElement<T extends HTMLElement>({
  element,
  forwardedRef,
  ...props
}: DOMMotionProps<T> & { element: React.ReactElement; forwardedRef?: React.Ref<T> }) {
  const elementType = element.type;
  const isAlreadyMotion =
    typeof elementType === "object" && elementType !== null && isMotionComponent(elementType);

  const Base = React.useMemo(
    () =>
      isAlreadyMotion
        ? (elementType as React.ElementType)
        : motion.create(elementType as React.ElementType),
    [isAlreadyMotion, elementType],
  );

  const { ref: childRef, ...childProps } = element.props as AnyProps;

  const mergedProps = mergeProps(childProps, props);

  return <Base {...mergedProps} ref={mergeRefs(childRef as React.Ref<T>, forwardedRef)} />;
}

function Slot<T extends HTMLElement = HTMLElement>({ children, ref, ...props }: SlotProps<T>) {
  if (!React.isValidElement(children)) return null;
  return <SlotElement element={children} forwardedRef={ref} {...props} />;
}

export { Slot, type SlotProps, type WithAsChild, type DOMMotionProps, type AnyProps };
