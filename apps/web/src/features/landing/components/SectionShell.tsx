import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SectionReveal } from "./SectionReveal";

interface SectionShellProps {
  id: string;
  title: string;
  /** One plain sentence under the heading. */
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A landing section on the dashboard's grid: 1200px, 12 columns, 24px gutters, 20/40 padding. */
export function SectionShell({ id, title, intro, children, className }: SectionShellProps) {
  const headingId = `${id}-heading`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("scroll-mt-8 py-20 md:py-28", className)}
    >
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-x-6 gap-y-8 px-5 md:grid-cols-12 md:gap-y-10 md:px-10">
        <SectionReveal className="flex flex-col gap-3 md:col-span-12">
          <h2
            id={headingId}
            className="max-w-[24ch] font-display text-[1.75rem] leading-tight font-bold md:text-[2.25rem]"
          >
            {title}
          </h2>
          {intro ? <p className="max-w-prose text-ink-soft">{intro}</p> : null}
        </SectionReveal>
        {children}
      </div>
    </section>
  );
}
