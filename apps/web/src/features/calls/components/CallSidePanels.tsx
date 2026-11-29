import { Panel } from "@/components/layout/Panel";

interface CallSidePanelsProps {
  longSummary: string | null;
  familyMessage: string | null;
}

/** The summary of a call and her message for the family, stacked beside the transcript. */
export function CallSidePanels({ longSummary, familyMessage }: CallSidePanelsProps) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      {longSummary && (
        <Panel title="How it went">
          <p className="leading-relaxed">{longSummary}</p>
        </Panel>
      )}
      {familyMessage && (
        <Panel title="Her message for the family" className="paper-grain">
          <blockquote className="border-l-4 border-neel pl-4 font-display text-[1.125rem] leading-relaxed">
            {familyMessage}
          </blockquote>
        </Panel>
      )}
    </div>
  );
}
