import type { Alert } from "@haalchaal/contracts";
import { Check } from "lucide-react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { formatMoment, presentSeverity } from "@/lib/alert-presentation";
import { cn } from "@/lib/utils";

interface AlertCardProps {
  alert: Alert;
  /** The newest open alert: the one thing this screen asks you to look at. */
  isFocal: boolean;
  onResolve: (alert: Alert) => void;
}

/** One open alert: how serious, what happened, what was said, what to do, and a resolve button. */
export function AlertCard({ alert, isFocal, onResolve }: AlertCardProps) {
  const severity = presentSeverity(alert.severity);
  const SeverityIcon = severity.icon;

  return (
    <motion.li
      layout
      initial={false}
      exit={{ opacity: 0, x: 48 }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
      className={cn(
        "space-y-4 rounded-card border bg-paper p-4 md:p-5",
        isFocal ? cn("border-2", severity.borderClass) : "border-line",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant={severity.badgeVariant} className="rounded-control">
          <SeverityIcon aria-hidden />
          {severity.word}
        </Badge>
        <time dateTime={alert.createdAt} className="text-sm text-ink-soft">
          {formatMoment(alert.createdAt)}
        </time>
      </div>

      <div className="space-y-2">
        <h3 className={cn("font-display font-bold", isFocal ? "text-2xl" : "text-lg")}>
          {alert.title}
        </h3>
        <p>{alert.detail}</p>
      </div>

      {alert.snippet === null ? (
        <p className="text-[17px] text-ink-soft">Transcript hidden in Settings</p>
      ) : (
        <blockquote className="border-l-4 border-line pl-4 text-ink-soft italic">
          {alert.snippet}
        </blockquote>
      )}

      <p>
        <span className="font-bold">What to do: </span>
        {alert.suggestedAction}
      </p>

      <div className="flex flex-wrap gap-2">
        <Button
          variant={isFocal ? "default" : "outline"}
          className="min-h-11 rounded-control"
          onClick={() => onResolve(alert)}
        >
          <Check aria-hidden />
          Mark resolved
        </Button>
        {alert.type === "order_pending" && (
          <Button asChild variant="outline" className="min-h-11 rounded-control">
            <Link to="../orders" relative="path">
              Review the order
            </Link>
          </Button>
        )}
      </div>
    </motion.li>
  );
}
