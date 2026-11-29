import { MotionConfig } from "motion/react";
import { PageGrid } from "@/components/layout/PageGrid";
import { PageHeader } from "@/components/layout/PageHeader";
import { UndoToast } from "@/components/ui/undo-toast";
import { useParentId } from "@/hooks/use-parent-id";
import { useUndoableResolve } from "@/hooks/use-undoable-resolve";
import { newestFirst } from "@/lib/alert-presentation";
import { useApiQuery } from "@/lib/api/hooks";
import { OpenAlertsPanel } from "./components/OpenAlertsPanel";
import { ResolvedAlertList } from "./components/ResolvedAlertList";

/**
 * Alerts on a 12-column grid: open alerts (the newest is the focal card) take eight columns,
 * the quiet resolved list takes four. Each panel loads and fails on its own.
 */
export function AlertsPage() {
  const parentId = useParentId();
  const open = useApiQuery("alerts.list", { params: { parentId }, query: { status: "open" } });
  const resolved = useApiQuery("alerts.list", {
    params: { parentId },
    query: { status: "resolved" },
  });
  const parent = useApiQuery("parents.get", { params: { parentId } });
  const { hiddenIds, toastAlert, resolve, undo, closeToast } = useUndoableResolve();

  const visibleAlerts = open.data
    ? newestFirst(open.data).filter((alert) => !hiddenIds.has(alert.id))
    : undefined;
  const aiName = parent.data?.persona.name ?? "Your helper";

  return (
    <MotionConfig reducedMotion="user">
      <PageHeader
        title="Alerts"
        description="Things that need you, newest first. Mark one resolved once you have dealt with it."
      />
      <PageGrid>
        <OpenAlertsPanel
          alerts={visibleAlerts}
          aiName={aiName}
          isError={open.isError}
          error={open.error}
          onRetry={() => void open.refetch()}
          onResolve={resolve}
          className="md:col-span-8"
        />
        <ResolvedAlertList
          alerts={resolved.data}
          isError={resolved.isError}
          error={resolved.error}
          onRetry={() => void resolved.refetch()}
          className="md:col-span-4 md:self-start"
        />
      </PageGrid>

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
