import { z } from "zod";
import { IsoDate, Paise } from "./common";

/** The admin's plan and this month's usage (Settings: Billing). Calls are billed by the minute. */
export const Billing = z.object({
  planName: z.string(),
  monthlyPricePaise: Paise,
  periodStart: IsoDate,
  periodEnd: IsoDate,
  minutesUsed: z.int().nonnegative(),
  minutesIncluded: z.int().nonnegative(),
  /** Prepaid credit left for minutes beyond the plan and for WhatsApp messages. */
  creditsPaise: Paise,
});
export type Billing = z.infer<typeof Billing>;
