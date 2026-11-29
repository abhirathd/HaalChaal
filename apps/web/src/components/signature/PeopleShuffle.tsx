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
 * Placeholder: the S2 agent builds the real component against these props.
 */
export function PeopleShuffle({
  people,
  onChange,
  alertedLabel = "Alerted",
  notAlertedLabel = "Not alerted",
  disabled,
  className,
}: PeopleShuffleProps) {
  return (
    <div className={className}>
      {[true, false].map((alerted) => (
        <fieldset key={String(alerted)} disabled={disabled}>
          <legend>{alerted ? alertedLabel : notAlertedLabel}</legend>
          {people
            .filter((person) => person.alerted === alerted)
            .map((person) => (
              <button key={person.id} type="button" onClick={() => onChange(person.id, !alerted)}>
                {person.name}
              </button>
            ))}
        </fieldset>
      ))}
    </div>
  );
}
