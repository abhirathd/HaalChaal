import { useSyncExternalStore } from "react";
import {
  deviceIsDark,
  readThemePreference,
  resolveTheme,
  saveThemePreference,
  subscribeToTheme,
  type Theme,
  type ThemePreference,
} from "@/lib/theme";

/** The reader's theme choice, the theme actually shown, and a setter. */
export function useTheme(): {
  preference: ThemePreference;
  theme: Theme;
  setPreference: (preference: ThemePreference) => void;
} {
  const preference = useSyncExternalStore<ThemePreference>(
    subscribeToTheme,
    readThemePreference,
    () => "system",
  );
  const dark = useSyncExternalStore(subscribeToTheme, deviceIsDark, () => false);
  return { preference, theme: resolveTheme(preference, dark), setPreference: saveThemePreference };
}
