import type { Alert } from "@haalchaal/contracts";
import { Link } from "react-router";
import { NotificationStack, type StackNotification } from "@/components/ui/notification-stack";
import { Button } from "@/components/ui/button";
import { UndoToast } from "@/components/ui/undo-toast";
import { useUndoableResolve } from "@/hooks/use-undoable-resolve";
import { formatMoment, newestFirst, presentSeverity } from "@/lib/alert-presentation";
import { PanelError, PanelSkeleton, TodayPanel } from "./TodayPanel";

const TONE: Record<Alert["severity"], StackNotification["tone"]> = {
  urgent: "urgent",
  high: "attention",
  normal: "neutral",
};

interface NeedsALookProps {
  alerts: Alert[] | undefined;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

/** Open alerts, newest first, two at a time; resolving waits five seconds so it can be undone. */
export function NeedsALook({ alerts, isError, error, onRetry }: NeedsALookProps) {
  const { hiddenIds, toastAlert, resolve, undo, closeToast } = useUndoableResolve();
  const visible = newestFirst(alerts ?? []).filter((alert) => !hiddenIds.has(alert.id));

  const items: StackNotification[] = visible.map((alert) => {
    const { icon: Icon, word } = presentSeverity(alert.severity);
    return {
      id: alert.id,
      title: alert.title,
      description: alert.suggestedAction,
      icon: <Icon aria-label={word} className="size-4" />,
      tone: TONE[alert.severity],
      meta: `${word}, ${formatMoment(alert.createdAt)}`,
      action: (
        <Button
          size="sm"
          variant="outline"
          className="min-h-11 rounded-[10px]"
          onClick={() => resolve(alert)}
        >
          Mark resolved
        </Button>
      ),
    };
  });

  return (
    <TodayPanel
      className="h-full"
      title="Needs a look"
      action={
        <Link
          to="../alerts"
          relative="path"
          className="inline-flex min-h-11 items-center text-sm font-medium text-neel underline underline-offset-4"
        >
          See all
        </Link>
      }
    >
      {isError ? (
        <PanelError error={error} onRetry={onRetry} />
      ) : !alerts ? (
        <PanelSkeleton label="Loading alerts" lines={3} />
      ) : items.length === 0 ? (
        <p className="text-ink-soft">Nothing needs you right now.</p>
      ) : (
        <NotificationStack
          items={items}
          maxVisible={2}
          defaultExpanded={items.length <= 2}
          className="max-w-none"
        />
      )}
      {toastAlert && (
        <UndoToast
          key={toastAlert.id}
          title="Alert marked resolved"
          description={toastAlert.title}
          undoLabel="Undo"
          restoredMessage="Alert restored"
          duration={5000}
          variant="success"
          onUndo={undo}
          onDismiss={closeToast}
        />
      )}
    </TodayPanel>
  );
}
