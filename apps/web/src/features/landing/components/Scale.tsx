import { ScaleFigure } from "./ScaleFigure";
import { SectionShell } from "./SectionShell";

/** Why now: how many parents, and how many of them may be losing their memory. */
export function Scale() {
  return (
    <SectionShell
      id="scale"
      title="Many families are doing this alone"
      intro="Most parents who live apart from their children are one phone call a day away from being noticed."
    >
      <ScaleFigure
        value={14.9}
        decimals={1}
        unit="crore"
        description="Indians are aged 60 and over."
        className="md:col-span-6"
        numberClassName="text-[4rem] leading-none md:text-[6rem]"
      />
      <ScaleFigure
        value={88}
        unit="lakh"
        description="live with dementia."
        className="md:col-span-3 md:self-end"
        numberClassName="text-[3rem] leading-none md:text-[3.5rem]"
      />
      <ScaleFigure
        value={100}
        unit="parents"
        description="in our pilot, across Thane, Mumbai and Pune."
        className="md:col-span-3 md:self-end"
        numberClassName="text-[3rem] leading-none md:text-[3.5rem]"
      />
      <p className="text-sm text-ink-soft md:col-span-12">
        Sources: UNFPA India Ageing Report 2023; LASI-DAD.
      </p>
    </SectionShell>
  );
}
