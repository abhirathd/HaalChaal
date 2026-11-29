import { BellOff } from "lucide-react";
import { AnimatePresence, MotionConfig } from "motion/react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/states/EmptyState";
import { LoadError } from "@/components/states/LoadError";
import { UndoToast } from "@/components/ui/undo-toast";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiQuery } from "@/lib/api/hooks";
import { newestFirst } from "@/lib/alert-presentation";
import { AlertCard } from "./components/AlertCard";
import { AlertsSkeleton } from "./components/AlertsSkeleton";
import { ResolvedAlertList } from "./components/ResolvedAlertList";
import { useUndoableResolve } from "@/hooks/use-undoable-resolve";

/** Open alerts with the newest as the focal card, then a quiet list of resolved ones. */
export function AlertsPage() {
  const parentId = useParentId();
  const open = useApiQuery("alerts.list", { params: { parentId }, query: { status: "open" } });
  const resolved = useApiQuery("alerts.list", {
    params: { parentId },
    query: { status: "resolved" },
  });
  const parent = useApiQuery("parents.get", { params: { parentId } });
  const { hiddenIds, toastAlert, resolve, undo, closeToast } = useUndoableResolve();

  if (open.isPending || resolved.isPending) return <AlertsSkeleton />;
  if (open.isError || resolved.isError) {
    return (
      <LoadError
        title="Alerts could not load"
        error={open.error ?? resolved.error}
        onRetry={() => {
          void open.refetch();
          void resolved.refetch();
        }}
      />
    );
  }

  const visibleAlerts = newestFirst(open.data).filter((alert) => !hiddenIds.has(alert.id));
  const aiName = parent.data?.persona.name ?? "Your helper";

  return (
    <MotionConfig reducedMotion="user">
      <PageHeader
        title="Alerts"
        description="Things that need you, newest first. Mark one resolved once you have dealt with it."
      />

      {visibleAlerts.length === 0 ? (
        <EmptyState
          icon={BellOff}
          title="Nothing needs your attention"
          description={`${aiName} will tell you here if something changes.`}
        />
      ) : (
        <ul className="max-w-2xl space-y-4" aria-label="Open alerts">
          <AnimatePresence mode="popLayout">
            {visibleAlerts.map((alert, index) => (
              <AlertCard key={alert.id} alert={alert} isFocal={index === 0} onResolve={resolve} />
            ))}
          </AnimatePresence>
        </ul>
      )}

      <div className="max-w-2xl">
        <ResolvedAlertList alerts={resolved.data} />
      </div>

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
    </MotionConfig>
  );
}
