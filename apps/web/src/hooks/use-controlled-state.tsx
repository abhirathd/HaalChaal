// Restyled to HaalChaal tokens from Animate UI and EasyUI.
import * as React from "react";

interface CommonControlledStateProps<T> {
  value?: T;
  defaultValue?: T;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useControlledState<T, Rest extends any[] = []>(
  props: CommonControlledStateProps<T> & {
    onChange?: (value: T, ...args: Rest) => void;
  },
): readonly [T | undefined, (next: T, ...args: Rest) => void] {
  const { value, defaultValue, onChange } = props;
  const isControlled = value !== undefined;

  const [state, setInternalState] = React.useState<T | undefined>(
    isControlled ? value : defaultValue,
  );

  React.useEffect(() => {
    if (value !== undefined) setInternalState(value);
  }, [value]);

  const setState = React.useCallback(
    (next: T, ...args: Rest) => {
      // A controlled value only changes when the owner passes a new one.
      if (!isControlled) setInternalState(next);
      onChange?.(next, ...args);
    },
    [onChange, isControlled],
  );

  return [isControlled ? value : state, setState] as const;
}
