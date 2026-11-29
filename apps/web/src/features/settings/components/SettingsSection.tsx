import type { ReactNode } from "react";

interface SettingsSectionProps {
  /** Matches an entry in the section index, so its link scrolls here. */
  id: string;
  title: string;
  description: ReactNode;
  children: ReactNode;
}

/** One block of Settings: a heading, a sentence about it, and its own controls. */
export function SettingsSection({ id, title, description, children }: SettingsSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      tabIndex={-1}
      className="scroll-mt-24 space-y-5 border-t border-line pt-8 outline-none first:border-t-0 first:pt-0"
    >
      <header className="max-w-prose space-y-1">
        <h2 id={`${id}-title`} className="text-xl font-bold">
          {title}
        </h2>
        <p className="text-ink-soft">{description}</p>
      </header>
      {children}
    </section>
  );
}
