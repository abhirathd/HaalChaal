import { useEffect, useRef, type ReactNode } from "react";

interface StepHeadingProps {
  title: string;
  children?: ReactNode;
}

/** The heading of a wizard step. Takes keyboard focus on arrival so screen readers announce the new step. */
export function StepHeading({ title, children }: StepHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="mb-8 space-y-2">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="font-display text-[1.6rem] leading-tight font-bold outline-none md:text-[2rem]"
      >
        {title}
      </h2>
      {children && <p className="max-w-prose text-ink-soft">{children}</p>}
    </div>
  );
}
