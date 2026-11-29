import { DAY_LANE_TITLES, type DayLane } from "./day-board-lanes";
import { DayBoardDoseCard } from "./day-board-dose-card";
import { DayBoardMealCard } from "./day-board-meal-card";

interface DayBoardLaneProps {
  lane: DayLane;
  aiName: string;
  addressAs: string;
}

/** One part of the day as a single list (done first, then still due), or one quiet line. */
export function DayBoardLane({ lane, aiName, addressAs }: DayBoardLaneProps) {
  const title = DAY_LANE_TITLES[lane.id];
  const cards = [...lane.done, ...lane.due];
  return (
    <section aria-label={title} className="flex min-w-0 flex-col gap-3">
      <h3 className="font-display text-lg text-ink">{title}</h3>
      {cards.length === 0 ? (
        <p className="text-sm text-ink-soft">Nothing due this {lane.id}.</p>
      ) : (
        <ul aria-label={title} className="flex flex-col gap-2">
          {cards.map((card) =>
            card.kind === "dose" ? (
              <DayBoardDoseCard
                key={card.layoutId}
                dose={card.dose}
                layoutId={card.layoutId}
                aiName={aiName}
                addressAs={addressAs}
              />
            ) : (
              <DayBoardMealCard key={card.layoutId} meal={card.meal} layoutId={card.layoutId} />
            ),
          )}
        </ul>
      )}
    </section>
  );
}
