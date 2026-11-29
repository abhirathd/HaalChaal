import { DAY_LANE_TITLES, type DayCard, type DayLane } from "./day-board-lanes";
import { DayBoardDoseCard } from "./day-board-dose-card";
import { DayBoardMealCard } from "./day-board-meal-card";

interface DayBoardLaneProps {
  lane: DayLane;
  aiName: string;
  addressAs: string;
}

interface CardListProps extends Omit<DayBoardLaneProps, "lane"> {
  heading: string;
  label: string;
  cards: DayCard[];
}

function CardList({ heading, label, cards, aiName, addressAs }: CardListProps) {
  return (
    <div className="flex flex-col gap-2">
      <h4 className="text-sm font-medium text-ink-soft">{heading}</h4>
      <ul aria-label={label} className="flex flex-col gap-2">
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
    </div>
  );
}

/** One part of the day with its Due and Done stacks, or one quiet line when it is empty. */
export function DayBoardLane({ lane, aiName, addressAs }: DayBoardLaneProps) {
  const title = DAY_LANE_TITLES[lane.id];
  const isEmpty = lane.due.length === 0 && lane.done.length === 0;
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h3 className="font-display text-lg text-ink">{title}</h3>
      {isEmpty ? (
        <p className="text-sm text-ink-soft">Nothing due this {lane.id}.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
          <CardList
            heading="Due"
            label={`${title}, due`}
            cards={lane.due}
            aiName={aiName}
            addressAs={addressAs}
          />
          <CardList
            heading="Done"
            label={`${title}, done`}
            cards={lane.done}
            aiName={aiName}
            addressAs={addressAs}
          />
        </div>
      )}
    </section>
  );
}
