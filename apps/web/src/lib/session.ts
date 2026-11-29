const SESSION_KEY = "haalchaal.session-token";

type Listener = () => void;

const listeners = new Set<Listener>();

/**
 * Used when localStorage is blocked (private windows, strict privacy settings):
 * the session then lasts until the page closes instead of failing outright.
 */
let tokenInMemory: string | null = null;

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function notify(): void {
  for (const listener of listeners) listener();
}

/** The signed-in admin's token, or null when nobody is signed in. */
export function getSessionToken(): string | null {
  try {
    return storage()?.getItem(SESSION_KEY) ?? tokenInMemory;
  } catch {
    return tokenInMemory;
  }
}

/** Starts a session with the token returned by sign-in or sign-up. */
export function saveSessionToken(token: string): void {
  // Memory holds the token only when storage cannot, so a sign-out in another tab still applies here.
  tokenInMemory = writeToStorage(token) ? null : token;
  notify();
}

function writeToStorage(token: string): boolean {
  const store = storage();
  if (!store) return false;
  try {
    store.setItem(SESSION_KEY, token);
    return true;
  } catch {
    return false;
  }
}

/** Ends the session on this device. */
export function clearSessionToken(): void {
  tokenInMemory = null;
  try {
    storage()?.removeItem(SESSION_KEY);
  } catch {
    // Nothing to remove when storage is blocked.
  }
  notify();
}

function onStorageEvent(event: StorageEvent): void {
  if (event.key === SESSION_KEY || event.key === null) notify();
}

/** Calls `listener` whenever the session changes, here or in another tab. Returns an unsubscribe. */
export function subscribeToSession(listener: Listener): () => void {
  listeners.add(listener);
  if (listeners.size === 1 && typeof window !== "undefined") {
    window.addEventListener("storage", onStorageEvent);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") {
      window.removeEventListener("storage", onStorageEvent);
    }
  };
}

/**
 * The `next` path to return to after sign-in, or null if it is missing or unsafe.
 * Only same-site paths are allowed, so a crafted link cannot send someone to another site.
 */
export function safeNextPath(raw: string | null): string | null {
  if (!raw?.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return null;
  return raw;
}
