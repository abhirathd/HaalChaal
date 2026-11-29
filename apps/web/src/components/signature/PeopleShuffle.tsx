import { LayoutGroup, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { PeopleShufflePerson } from "./people-shuffle-person";

export interface ShufflePerson {
  /** Stable key; for emergency contacts the phone number works. */
  id: string;
  name: string;
  /** Second line under the name: "Neighbour, flat 4B". */
  detail: string;
  alerted: boolean;
}

export interface PeopleShuffleProps {
  people: ShufflePerson[];
  /** Called when a person is moved between the groups by click, tap or keyboard. */
  onChange: (id: string, alerted: boolean) => void;
  /** Group headings; default "Alerted" and "Not alerted". */
  alertedLabel?: string;
  notAlertedLabel?: string;
  /** While a save is in flight. */
  disabled?: boolean;
  className?: string;
}

/**
 * Two groups of initials avatars; selecting a person moves them to the other group with a
 * spring and a short arc. Coloured when alerted, grey when not.
 */
export function PeopleShuffle({
  people,
  onChange,
  alertedLabel = "Alerted",
  notAlertedLabel = "Not alerted",
  disabled,
  className,
}: PeopleShuffleProps) {
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [movedId, setMovedId] = useState<string | null>(null);
  const movedAlerted = people.find((person) => person.id === movedId)?.alerted;

  // The button remounts in the other group, so focus is handed back to it after the move.
  useEffect(() => {
    if (movedId === null) return;
    const buttons = containerRef.current?.querySelectorAll<HTMLButtonElement>("button");
    Array.from(buttons ?? [])
      .find((button) => button.dataset.personId === movedId)
      ?.focus();
  }, [movedId, movedAlerted]);

  const groups = [
    { alerted: true, label: alertedLabel },
    { alerted: false, label: notAlertedLabel },
  ];

  return (
    <LayoutGroup>
      <div ref={containerRef} className={cn("grid gap-6 md:grid-cols-2", className)}>
        {groups.map((group) => {
          const members = people.filter((person) => person.alerted === group.alerted);
          return (
            <section key={String(group.alerted)} aria-labelledby={`shuffle-${group.alerted}`}>
              <h3 id={`shuffle-${group.alerted}`} className="mb-2 font-display text-base text-ink">
                {group.label}
              </h3>
              {members.length === 0 ? (
                <p className="text-sm text-ink-soft">Nobody yet.</p>
              ) : (
                <ul className="flex flex-col gap-1">
                  {members.map((person) => (
                    <PeopleShufflePerson
                      key={person.id}
                      {...person}
                      disabled={disabled}
                      isArcing={!reduceMotion && person.id === movedId}
                      onPress={() => {
                        setMovedId(person.id);
                        onChange(person.id, !person.alerted);
                      }}
                    />
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
