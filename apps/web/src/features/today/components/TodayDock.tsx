import { BellIcon, PackageIcon, PhoneIcon } from "lucide-react";
import { useNavigate } from "react-router";
import { FloatingActionDock } from "@/components/ui/floating-action-dock";

interface TodayDockProps {
  addressAs: string;
  hasOpenAlerts: boolean;
  /** Colour of the alerts dot: sindoor only when something is urgent. */
  alertTone: "urgent" | "attention" | "neutral";
  hasPendingOrder: boolean;
  onCallNow: () => void;
}

/** Phone-only shortcuts at the bottom of Today: call now, alerts and orders. */
export function TodayDock({
  addressAs,
  hasOpenAlerts,
  alertTone,
  hasPendingOrder,
  onCallNow,
}: TodayDockProps) {
  const navigate = useNavigate();
  return (
    <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center md:hidden">
      <FloatingActionDock
        ariaLabel="Quick actions"
        items={[
          {
            id: "call",
            label: `Call ${addressAs} now`,
            icon: <PhoneIcon aria-hidden className="size-5" />,
            onClick: onCallNow,
          },
          {
            id: "alerts",
            label: "Alerts",
            icon: <BellIcon aria-hidden className="size-5" />,
            onClick: () => void navigate("../alerts", { relative: "path" }),
            badge: hasOpenAlerts,
            badgeTone: alertTone,
          },
          {
            id: "orders",
            label: "Orders",
            icon: <PackageIcon aria-hidden className="size-5" />,
            onClick: () => void navigate("../orders", { relative: "path" }),
            badge: hasPendingOrder,
            badgeTone: "attention",
          },
        ]}
      />
    </div>
  );
}
