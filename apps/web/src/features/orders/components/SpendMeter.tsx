import { Progress } from "@/components/ui/progress";
import { formatRupees } from "@/lib/format";

interface SpendMeterProps {
  spentPaise: number;
  limitPaise: number;
}

/** This week's spend against the limit, as a bar and one plain sentence. */
export function SpendMeter({ spentPaise, limitPaise }: SpendMeterProps) {
  const percent = limitPaise === 0 ? 0 : Math.min(100, Math.round((spentPaise / limitPaise) * 100));
  const sentence = `${formatRupees(spentPaise)} of ${formatRupees(limitPaise)} spent this week.`;

  return (
    <section
      aria-labelledby="weekly-spend-heading"
      className="max-w-2xl space-y-3 rounded-xl border border-line bg-paper p-5"
    >
      <h2 id="weekly-spend-heading" className="text-lg font-bold">
        This week
      </h2>
      <Progress
        value={percent}
        aria-label="Spent this week against your weekly limit"
        className="h-3 bg-wall [&>*]:bg-neel"
      />
      <p>{sentence}</p>
    </section>
  );
}
