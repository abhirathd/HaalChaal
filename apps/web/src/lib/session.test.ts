import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearSessionToken,
  getSessionToken,
  safeNextPath,
  saveSessionToken,
  subscribeToSession,
} from "./session";

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => void values.delete(key),
    setItem: (key, value) => void values.set(key, value),
  };
}

function blockedStorage(): Storage {
  const refuse = () => {
    throw new DOMException("Blocked", "SecurityError");
  };
  return { ...memoryStorage(), getItem: refuse, setItem: refuse, removeItem: refuse };
}

function stubWindow(localStorage: Storage) {
  const storageListeners: ((event: StorageEvent) => void)[] = [];
  vi.stubGlobal("window", {
    localStorage,
    addEventListener: (_type: string, listener: (event: StorageEvent) => void) => {
      storageListeners.push(listener);
    },
    removeEventListener: vi.fn(),
  });
  return {
    /** What a browser does in this tab when another tab changes localStorage. */
    dispatchStorage: (key: string | null) => {
      for (const listener of storageListeners) listener({ key } as StorageEvent);
    },
  };
}

/** Readable storage that refuses writes, like Safari in a private window. */
function readOnlyStorage(initial: Record<string, string>): Storage {
  const store = memoryStorage();
  for (const [key, value] of Object.entries(initial)) store.setItem(key, value);
  return {
    ...store,
    getItem: store.getItem,
    removeItem: store.removeItem,
    setItem: () => {
      throw new DOMException("Full", "QuotaExceededError");
    },
  };
}

describe("session token", () => {
  beforeEach(() => clearSessionToken());
  afterEach(() => vi.unstubAllGlobals());

  it("saves, reads and clears the token through localStorage", () => {
    const localStorage = memoryStorage();
    stubWindow(localStorage);

    saveSessionToken("tok_1");
    expect(getSessionToken()).toBe("tok_1");
    expect(localStorage.length).toBe(1);

    clearSessionToken();
    expect(getSessionToken()).toBeNull();
  });

  it("keeps the session in memory when storage is blocked", () => {
    stubWindow(blockedStorage());

    saveSessionToken("tok_private");
    expect(getSessionToken()).toBe("tok_private");
  });

  it("follows a sign-out made in another tab and tells subscribers", () => {
    const localStorage = memoryStorage();
    const { dispatchStorage } = stubWindow(localStorage);

    saveSessionToken("tok_shared");
    const seenTokens: (string | null)[] = [];
    const unsubscribe = subscribeToSession(() => seenTokens.push(getSessionToken()));

    localStorage.removeItem("haalchaal.session-token");
    dispatchStorage("haalchaal.session-token");
    unsubscribe();

    expect(getSessionToken()).toBeNull();
    expect(seenTokens).toEqual([null]);
  });

  it("returns the new token when the write fails but an old one is stored", () => {
    const localStorage = readOnlyStorage({ "haalchaal.session-token": "tok_old" });
    stubWindow(localStorage);

    saveSessionToken("tok_new");
    expect(getSessionToken()).toBe("tok_new");

    localStorage.setItem = memoryStorage().setItem;
    localStorage.removeItem("haalchaal.session-token");
    expect(getSessionToken()).toBeNull();
  });

  it("lets another tab's token win over one held in memory", () => {
    const localStorage = readOnlyStorage({ "haalchaal.session-token": "tok_old" });
    stubWindow(localStorage);

    saveSessionToken("tok_new");
    localStorage.removeItem("haalchaal.session-token");
    Object.defineProperty(localStorage, "getItem", { value: () => "tok_other_tab" });

    expect(getSessionToken()).toBe("tok_other_tab");
  });

  it("tells subscribers about every change until they unsubscribe", () => {
    stubWindow(memoryStorage());
    const listener = vi.fn();
    const unsubscribe = subscribeToSession(listener);

    saveSessionToken("tok_2");
    clearSessionToken();
    unsubscribe();
    saveSessionToken("tok_3");

    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe("safeNextPath", () => {
  it.each([
    ["/p/par_sunita/alerts?status=all", "/p/par_sunita/alerts?status=all"],
    [null, null],
    ["", null],
    ["https://example.com", null],
    ["//example.com", null],
    ["/\\example.com", null],
    ["/\t/example.com", null],
    ["/\n/example.com", null],
    ["/\r/example.com", null],
  ])("%s becomes %s", (raw, expected) => {
    expect(safeNextPath(raw)).toBe(expected);
  });
});
