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
  vi.stubGlobal("window", {
    localStorage,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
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

  it("follows a sign-out made in another tab", () => {
    const localStorage = memoryStorage();
    stubWindow(localStorage);

    saveSessionToken("tok_shared");
    localStorage.removeItem("haalchaal.session-token");
    expect(getSessionToken()).toBeNull();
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
  ])("%s becomes %s", (raw, expected) => {
    expect(safeNextPath(raw)).toBe(expected);
  });
});
