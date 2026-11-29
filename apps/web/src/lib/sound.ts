import { useSyncExternalStore } from "react";

/**
 * Opt-in interface sounds (docs/design/EFFECTS_PLAYBOOK.md effects 18 and 20): off by default,
 * switched on in Settings, quiet, and only ever played from a user's click, never on load.
 */
const SOUND_KEY = "haalchaal.sounds";
const VOLUME = 0.25;
const listeners = new Set<() => void>();

export function areSoundsOn(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
}

export function setSoundsOn(isOn: boolean): void {
  try {
    if (isOn) window.localStorage.setItem(SOUND_KEY, "on");
    else window.localStorage.removeItem(SOUND_KEY);
  } catch {
    // Blocked storage: sounds simply stay off.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Whether sounds are on, for the Settings switch. */
export function useSoundsOn(): [boolean, (isOn: boolean) => void] {
  const isOn = useSyncExternalStore(subscribe, areSoundsOn, () => false);
  return [isOn, setSoundsOn];
}

async function play(load: () => Promise<{ dataUri: string }>): Promise<void> {
  if (!areSoundsOn()) return;
  try {
    const [{ playSound }, asset] = await Promise.all([import("./sounds/sound-engine"), load()]);
    await playSound(asset.dataUri, { volume: VOLUME });
  } catch {
    // A sound that fails to play is not worth telling anyone about.
  }
}

/** A soft click for "Approve order" and "Call now". Call it from the click handler. */
export function playClick(): void {
  void play(() => import("./sounds/click-soft").then((module) => module.clickSoftSound));
}

/** A small toggle sound for switches. Call it from the change handler. */
export function playToggle(): void {
  void play(() => import("./sounds/toggle-001").then((module) => module.toggle001Sound));
}
