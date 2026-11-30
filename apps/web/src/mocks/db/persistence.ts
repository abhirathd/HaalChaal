import { DEMO_CREDENTIALS, istDate } from "@haalchaal/contracts/fixtures";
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
 * The saved database if it is well formed, from this version and today; otherwise fresh seed
 * data. Seed dates are relative to today, so yesterday's saved data would show the wrong day:
 * a reload on a new India calendar date therefore resets everything, accounts included.
 */
export function loadDatabase(storage: Storage | null, now: Date): MockDatabase {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return seedDatabase(now);
    const saved = parseSaved(raw);
    if (!saved || saved.seededOn !== istDate(now)) return seedDatabase(now);
    // Passwords are never saved, so only the demo account can sign in again after a reload.
    return { ...saved, passwords: { [DEMO_CREDENTIALS.email]: DEMO_CREDENTIALS.password } };
  } catch {
    return seedDatabase(now);
  }
}

/** Saves everything except passwords, which stay in memory so they never reach sessionStorage. */
export function saveDatabase(storage: Storage | null, db: MockDatabase): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify({ ...db, passwords: {} }));
  } catch {
    // Full or blocked storage only means the next reload starts from the seed data.
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isAdmin = (value: unknown): boolean =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.name === "string" &&
  typeof value.email === "string";

/** A parent record needs its owner and the profile that every resolver reads first. */
const isParentRecord = (value: unknown): boolean =>
  isRecord(value) &&
  typeof value.adminId === "string" &&
  isRecord(value.parent) &&
  Array.isArray(value.medicines) &&
  isRecord(value.doseStatuses) &&
  isRecord(value.today) &&
  Array.isArray(value.alerts) &&
  Array.isArray(value.orders) &&
  Array.isArray(value.calls) &&
  Array.isArray(value.callDetails) &&
  Array.isArray(value.stories) &&
  Array.isArray(value.topics) &&
  Array.isArray(value.facts) &&
  Array.isArray(value.messages);

/**
 * The one cast in the mocks: the saved value is checked for the shape the resolvers rely on
 * first, and the MSW handlers still validate every response against the contract.
 */
function parseSaved(raw: string): MockDatabase | null {
  const value: unknown = JSON.parse(raw);
  if (!isRecord(value)) return null;
  const isValid =
    value.version === 2 &&
    typeof value.seededOn === "string" &&
    Array.isArray(value.admins) &&
    value.admins.every(isAdmin) &&
    isRecord(value.parents) &&
    Object.values(value.parents).every(isParentRecord);
  return isValid ? (value as unknown as MockDatabase) : null;
}
