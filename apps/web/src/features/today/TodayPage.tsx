import { useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useParentId } from "@/hooks/use-parent-id";
import { CallStatusLine } from "./components/CallStatusLine";
import { CallsThisMonth } from "./components/CallsThisMonth";
import { FamilyNote } from "./components/FamilyNote";
import { HerDayPanel } from "./components/HerDayPanel";
import { LiveCallSheet } from "./components/LiveCallSheet";
import { MoodPanel } from "./components/MoodPanel";
import { NeedsYouLine } from "./components/NeedsYouLine";
import { NeedsALook } from "./components/NeedsALook";
import { RefillPanel } from "./components/RefillPanel";
import { StatStrip } from "./components/StatStrip";
import { StatusBar } from "./components/StatusBar";
import { TodayDock } from "./components/TodayDock";
import { TodayHeadline } from "./components/TodayHeadline";
import { PanelError } from "@/components/layout/Panel";
import { TodaysMemory } from "./components/TodaysMemory";
import { useCallNow } from "./use-call-now";
import { useTodayData } from "./use-today-data";

/**
 * Today, on a 12-column grid. On a laptop the first screen answers "Is she all right today?":
 * status, headline, mood, the numbers and the start of her day. Phones get their own order.
 */
export function TodayPage() {
  const parentId = useParentId();
  const data = useTodayData(parentId);
  const call = useCallNow(parentId, data.addressAs);
  const callButton = useRef<HTMLButtonElement>(null);
  const { snapshot, today, trends, parent, calls } = data;
  const retryToday = () => void today.refetch();
  const retryTrends = () => void trends.refetch();
  const isCallBusyElsewhere = snapshot?.call.status === "in_progress" && !call.activeCallId;

  return (
    <article className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-x-6 gap-y-8 pb-24 md:grid-cols-12 md:gap-y-10 md:pb-0">
      <div className="order-1 md:order-none md:col-span-12">
        <StatusBar
          date={snapshot?.date}
          call={snapshot?.call}
          liveCall={call.live.call.data}
          elapsedSeconds={call.live.elapsedSeconds}
          addressAs={data.addressAs}
          buttonLabel={call.buttonLabel}
          isButtonDisabled={call.isStarting || isCallBusyElsewhere}
          callButtonRef={callButton}
          onCallNow={call.callNow}
          onListenIn={call.openSheet}
        />
      </div>

      <header className="order-2 flex min-w-0 flex-col justify-center gap-3 md:order-none md:col-span-8">
        {today.isError ? (
          <PanelError error={today.error} onRetry={retryToday} />
        ) : snapshot ? (
          <>
            <TodayHeadline headline={snapshot.headline} />
            <CallStatusLine call={snapshot.call} aiName={data.aiName} addressAs={data.addressAs} />
            <NeedsYouLine alerts={data.alerts.data} />
          </>
        ) : (
          <div role="status" aria-busy="true" aria-label="Loading today" className="space-y-3">
            <Skeleton className="h-10 w-full max-w-[28ch] rounded-control" />
            <Skeleton className="h-10 w-2/3 rounded-control" />
            <Skeleton className="h-5 w-1/2 rounded-control" />
          </div>
        )}
      </header>

      <div className="order-8 md:order-none md:col-span-4">
        <MoodPanel
          mood={snapshot?.mood}
          points={trends.data?.points}
          isError={today.isError || trends.isError}
          error={today.error ?? trends.error}
          onRetry={today.isError ? retryToday : retryTrends}
        />
      </div>

      <div className="order-3 min-w-0 md:order-none md:col-span-12">
        <StatStrip
          {...data.stats}
          failures={{
            medicines: today.isError
              ? { error: today.error, onRetry: retryToday }
              : trends.isError
                ? { error: trends.error, onRetry: retryTrends }
                : null,
            calls: trends.isError ? { error: trends.error, onRetry: retryTrends } : null,
            spend: data.orders.isError
              ? { error: data.orders.error, onRetry: () => void data.orders.refetch() }
              : null,
          }}
        />
      </div>

      <div className="order-5 min-w-0 md:order-none md:col-span-8 md:h-full">
        <HerDayPanel
          entries={data.herDay}
          isError={today.isError || calls.isError}
          error={today.error ?? calls.error}
          onRetry={today.isError ? retryToday : () => void calls.refetch()}
        />
      </div>

      <div className="order-6 flex min-w-0 flex-col gap-6 md:order-none md:col-span-4">
        <FamilyNote
          message={snapshot?.familyMessage ?? null}
          isLoading={!snapshot && !today.isError}
          error={today.isError ? { cause: today.error, onRetry: retryToday } : null}
          aiName={data.aiName}
          addressAs={data.addressAs}
          saidOn={data.saidOn}
          whenDelivered={data.whenDelivered}
        />
        <TodaysMemory
          stories={data.stories.data}
          today={snapshot?.date}
          isError={data.stories.isError}
          error={data.stories.error}
          onRetry={() => void data.stories.refetch()}
        />
      </div>

      <div className="order-4 min-w-0 md:order-none md:col-span-7 md:h-full">
        <NeedsALook
          alerts={data.alerts.data}
          isError={data.alerts.isError}
          error={data.alerts.error}
          onRetry={() => void data.alerts.refetch()}
        />
      </div>

      <div className="order-7 min-w-0 md:order-none md:col-span-5">
        <RefillPanel
          orders={data.orders.data}
          isError={data.orders.isError}
          error={data.orders.error}
          onRetry={() => void data.orders.refetch()}
        />
      </div>

      <div className="order-9 min-w-0 md:order-none md:col-span-12">
        <CallsThisMonth
          points={trends.data?.points}
          parent={parent.data}
          isError={trends.isError}
          error={trends.error}
          onRetry={retryTrends}
        />
      </div>

      <TodayDock
        addressAs={data.addressAs}
        hasOpenAlerts={(data.alerts.data?.length ?? 0) > 0}
        alertTone={
          data.alerts.data?.some((alert) => alert.severity === "urgent")
            ? "urgent"
            : data.alerts.data?.some((alert) => alert.severity === "high")
              ? "attention"
              : "neutral"
        }
        hasPendingOrder={
          data.orders.data?.orders.some((order) => order.status === "pending") ?? false
        }
        onCallNow={call.callNow}
      />
      <LiveCallSheet
        isOpen={call.isSheetOpen}
        callId={call.activeCallId}
        live={call.live}
        aiName={data.aiName}
        addressAs={data.addressAs}
        onClose={call.closeSheet}
        returnFocusTo={callButton}
      />
    </article>
  );
}
