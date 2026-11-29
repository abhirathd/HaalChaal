import { DotTracker } from "@/components/signature/DotTracker";
import { PILOT_METRICS } from "../landing-content";
import { SectionShell } from "./SectionShell";

/** What the 100-parent pilot is aiming for. Said plainly as targets, not results. */
export function PilotTargets() {
  return (
    <SectionShell
      id="pilot-targets"
      title="Pilot targets"
      intro="These are targets for the 100-parent pilot, not results. We have not measured them yet, and we will share what we find."
    >
      <div className="rounded-[20px] border border-line bg-paper p-5 md:col-span-9 md:p-6">
        <DotTracker metrics={PILOT_METRICS} />
      </div>
    </SectionShell>
  );
}
