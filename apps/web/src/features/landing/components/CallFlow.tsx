import ScrollStack, { ScrollStackItem } from "@/components/reactbits/ScrollStack";
import { CALL_STEPS } from "../landing-content";
import { useStillPage } from "../use-still-page";
import { CallStepCard } from "./CallStepCard";
import { SectionShell } from "./SectionShell";

const CARD_SURFACE = { background: "var(--paper)", color: "var(--ink)" } as const;

/**
 * The page's one scroll effect: the seven moments of a call stack up as you scroll. Phones and
 * reduced motion get the same seven moments as a plain list.
 */
export function CallFlow() {
  const isStill = useStillPage();

  return (
    <SectionShell
      id="how-a-call-goes"
      title="How a call goes"
      intro="Seven moments, a few minutes, and every one of them written down for the family."
    >
      <div className="md:col-span-12">
        {isStill ? (
          <ol className="flex flex-col gap-4">
            {CALL_STEPS.map((step, index) => (
              <li key={step.id} className="rounded-[14px] border border-line bg-paper p-5">
                <CallStepCard step={step} position={index + 1} total={CALL_STEPS.length} />
              </li>
            ))}
          </ol>
        ) : (
          <ScrollStack
            useWindowScroll
            smoothScroll={false}
            stackPosition="18%"
            itemDistance={120}
            itemStackDistance={20}
            baseScale={0.9}
            itemScale={0.02}
            dimAmount={0.06}
          >
            {CALL_STEPS.map((step, index) => (
              <ScrollStackItem
                key={step.id}
                itemClassName="!h-auto min-h-80 !rounded-[20px] border border-line !p-8"
                style={CARD_SURFACE}
              >
                <CallStepCard step={step} position={index + 1} total={CALL_STEPS.length} />
              </ScrollStackItem>
            ))}
          </ScrollStack>
        )}
      </div>
    </SectionShell>
  );
}
