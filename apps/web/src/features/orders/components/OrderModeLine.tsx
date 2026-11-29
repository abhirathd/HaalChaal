import type { OrderSettings } from "@haalchaal/contracts";
import { Link } from "react-router";
import { describeOrderMode } from "@/lib/order-logic";

interface OrderModeLineProps {
  settings: OrderSettings;
}

/** How orders are approved right now, with a way to change it. */
export function OrderModeLine({ settings }: OrderModeLineProps) {
  return (
    <span>
      {describeOrderMode(settings.mode, settings.bufferMinutes)}.{" "}
      <Link to="../settings" className="font-bold text-neel underline underline-offset-4">
        Change in Settings
      </Link>
    </span>
  );
}
