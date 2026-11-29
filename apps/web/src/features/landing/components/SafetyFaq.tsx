import { SmoothAccordion } from "@/components/ui/smooth-accordion";
import { SAFETY_ITEMS } from "../landing-content";
import { SectionShell } from "./SectionShell";

const ITEMS = SAFETY_ITEMS.map((item) => ({
  id: item.id,
  title: item.title,
  content: <p className="max-w-prose">{item.answer}</p>,
}));

/** The five worries a family has first, answered plainly. */
export function SafetyFaq() {
  return (
    <SectionShell
      id="safety"
      title="Safety, in plain words"
      intro="Your mother trusts the voice on the phone. These are the promises that keep it safe."
    >
      <div className="md:col-span-8">
        <SmoothAccordion items={ITEMS} defaultOpen={["otp"]} />
      </div>
    </SectionShell>
  );
}
