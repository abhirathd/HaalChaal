import type { ReactNode } from "react";
import { Panel } from "@/components/layout/Panel";
import { SmoothAccordion } from "@/components/ui/smooth-accordion";
import { useIsPhone } from "../logic/useIsPhone";

interface SettingsSectionProps {
  /** Matches an entry in the section index, so its link scrolls here. */
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}

/** One block of Settings: a panel on a laptop, a folding accordion item on a phone. */
export function SettingsSection({ id, title, description, children }: SettingsSectionProps) {
  const isPhone = useIsPhone();

  const body = (
    <div className="space-y-4">
      <p className="max-w-prose text-ink-soft">{description}</p>
      {children}
    </div>
  );

  return (
    <div id={id} tabIndex={-1} className="scroll-mt-6 outline-none">
      {isPhone ? (
        <SmoothAccordion
          items={[
            {
              id,
              title,
              content: body,
            },
          ]}
        />
      ) : (
        <Panel title={title}>{body}</Panel>
      )}
    </div>
  );
}
