import { istDate } from "@haalchaal/contracts/fixtures";
import type { MockDatabase } from "./database";
import { seedDatabase } from "./seed";

const STORAGE_KEY = "haalchaal.mock-db";

/** sessionStorage when the browser allows it; null in tests or when storage is blocked. */
export function browserSessionStorage(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * The saved database if it is from this version and today; otherwise fresh seed data.
 * Seed dates are relative to today, so yesterday's saved data would show the wrong day.
 */
export function loadDatabase(storage: Storage | null, now: Date): MockDatabase {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return seedDatabase(now);
    const saved = parseSaved(raw);
    return saved?.version === 1 && saved.seededOn === istDate(now) ? saved : seedDatabase(now);
  } catch {
    return seedDatabase(now);
  }
}

export function saveDatabase(storage: Storage | null, db: MockDatabase): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Full or blocked storage only means the next reload starts from the seed data.
  }
}

/**
 * The one cast in the mocks: the data was written by saveDatabase, and the MSW handlers
 * still validate every response against the contract, so a bad save cannot reach a screen.
 */
function parseSaved(raw: string): MockDatabase | null {
  const value: unknown = JSON.parse(raw);
  return typeof value === "object" && value !== null ? (value as MockDatabase) : null;
}
