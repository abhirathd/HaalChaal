import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  /** One or two plain sentences under the title. */
  description?: ReactNode;
  /** Buttons for the page's main actions; they wrap below the title on phones. */
  actions?: ReactNode;
}

/** The top of every dashboard screen: the page's one h1, a short line, and its actions. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="max-w-prose space-y-2">
        <h1 className="text-[1.6rem] leading-tight font-bold md:text-[2rem]">{title}</h1>
        {description && <p className="text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
