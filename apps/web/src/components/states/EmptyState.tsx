import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  /** What will fill this space, and when: "Stories appear after Maya's first calls." */
  description: ReactNode;
  icon?: LucideIcon;
  /** The next step, usually one Button or Link. */
  action?: ReactNode;
}

/** Shown when a list has nothing in it yet. The only centred text in the dashboard. */
export function EmptyState({ title, description, icon: Icon, action }: EmptyStateProps) {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-[20px] border border-dashed border-line px-6 py-12 text-center">
      {Icon && <Icon aria-hidden className="size-8 text-ink-soft" strokeWidth={1.5} />}
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-ink-soft">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </section>
  );
}
