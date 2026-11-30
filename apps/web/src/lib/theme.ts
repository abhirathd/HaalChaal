/** What the reader chose. "system" follows the device's light or dark setting. */
export type ThemePreference = "light" | "dark" | "system";
export type Theme = "light" | "dark";

/** Also read by the inline script in index.html, which applies the theme before first paint. */
const THEME_KEY = "haalchaal.theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";
const THEME_COLOR: Record<Theme, string> = { light: "#e6eee9", dark: "#121820" };

const listeners = new Set<() => void>();

/** The choice made while storage was blocked, so it still beats later device changes. */
let unsavedPreference: ThemePreference | null = null;

export function resolveTheme(preference: ThemePreference, deviceIsDark: boolean): Theme {
  if (preference === "system") return deviceIsDark ? "dark" : "light";
  return preference;
}

export function readThemePreference(): ThemePreference {
  if (unsavedPreference) return unsavedPreference;
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

export function deviceIsDark(): boolean {
  return typeof window !== "undefined" && window.matchMedia(DARK_QUERY).matches;
}

/** Puts the theme on the page: the `.dark` class for our tokens, and the browser bar colour. */
export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
}

export function saveThemePreference(preference: ThemePreference): void {
  try {
    if (preference === "system") window.localStorage.removeItem(THEME_KEY);
    else window.localStorage.setItem(THEME_KEY, preference);
    unsavedPreference = null;
  } catch {
    // Blocked storage: the choice still applies until the page closes.
    unsavedPreference = preference;
  }
  applyTheme(resolveTheme(preference, deviceIsDark()));
  for (const listener of listeners) listener();
}

/** Calls `listener` when the preference or the device setting changes. Returns an unsubscribe. */
export function subscribeToTheme(listener: () => void): () => void {
  const media = window.matchMedia(DARK_QUERY);
  const onDeviceChange = () => {
    if (readThemePreference() === "system") applyTheme(resolveTheme("system", media.matches));
    listener();
  };
  // Another tab changed the choice: show it here too.
  const onStorageChange = (event: StorageEvent) => {
    if (event.key !== THEME_KEY && event.key !== null) return;
    unsavedPreference = null;
    applyTheme(resolveTheme(readThemePreference(), media.matches));
    listener();
  };
  listeners.add(listener);
  media.addEventListener("change", onDeviceChange);
  window.addEventListener("storage", onStorageChange);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", onDeviceChange);
    window.removeEventListener("storage", onStorageChange);
  };
}
