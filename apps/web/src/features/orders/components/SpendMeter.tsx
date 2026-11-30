import { Progress } from "@/components/ui/progress";
import { formatWholeRupees } from "@/lib/format";

interface SpendMeterProps {
  spentPaise: number;
  limitPaise: number;
}

/** This week's spend against the limit: the amount, a bar on a fixed 0 to limit scale, one sentence. */
export function SpendMeter({ spentPaise, limitPaise }: SpendMeterProps) {
  const percent = limitPaise === 0 ? 0 : Math.min(100, Math.round((spentPaise / limitPaise) * 100));
  const leftPaise = Math.max(0, limitPaise - spentPaise);
  const sentence =
    spentPaise > limitPaise
      ? `Spent this week, over the ${formatWholeRupees(limitPaise)} limit.`
      : `Spent this week. ${formatWholeRupees(leftPaise)} left before the ${formatWholeRupees(limitPaise)} limit.`;

  return (
    <div className="space-y-3">
      <p className="font-display text-3xl font-bold">{formatWholeRupees(spentPaise)}</p>
      <Progress
        value={percent}
        aria-label="Spent this week against your weekly limit"
        className="h-3 rounded-control bg-wall [&>*]:bg-neel"
      />
      <p className="text-ink-soft">{sentence}</p>
    </div>
  );
}
