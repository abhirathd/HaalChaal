import { Tabs, TabsList, TabsTrigger } from "@/components/animate-ui/components/radix/tabs";
import { windowOptions, type WindowDays } from "../trend-windows";

interface WindowTabsProps {
  days: WindowDays;
  onDaysChange: (days: WindowDays) => void;
}

function isWindowDays(value: string): value is `${WindowDays}` {
  return windowOptions.some((option) => String(option.days) === value);
}

/** Switches every panel on the screen between the last 7, 30 and 90 days. */
export function WindowTabs({ days, onDaysChange }: WindowTabsProps) {
  return (
    <Tabs
      value={String(days)}
      onValueChange={(value) => {
        if (isWindowDays(value)) onDaysChange(Number(value) as WindowDays);
      }}
    >
      <TabsList aria-label="Time window" className="h-11 rounded-control">
        {windowOptions.map((option) => (
          <TabsTrigger key={option.days} value={String(option.days)}>
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
