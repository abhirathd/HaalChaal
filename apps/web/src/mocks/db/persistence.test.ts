import { SUNITA_ID } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { loadDatabase, saveDatabase } from "./persistence";
import { seedDatabase } from "./seed";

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

const now = new Date("2026-11-29T03:00:00Z");

describe("mock database persistence", () => {
  it("restores what was saved earlier the same day", () => {
    const storage = memoryStorage();
    const db = seedDatabase(now);
    db.admins.push({ id: "adm_priya", name: "Priya", email: "priya@example.com" });
    saveDatabase(storage, db);

    const restored = loadDatabase(storage, now);
    expect(restored.admins.map((admin) => admin.id)).toContain("adm_priya");
  });

  it("starts from seed data on a new day", () => {
    const storage = memoryStorage();
    const db = seedDatabase(now);
    db.admins.push({ id: "adm_priya", name: "Priya", email: "priya@example.com" });
    saveDatabase(storage, db);

    const tomorrow = new Date("2026-11-30T03:00:00Z");
    expect(loadDatabase(storage, tomorrow).admins).toHaveLength(1);
  });

  it("falls back to seed data when storage is missing or broken", () => {
    const broken = memoryStorage();
    broken.setItem("haalchaal.mock-db", "{not json");
    expect(loadDatabase(null, now).parents[SUNITA_ID]).toBeDefined();
    expect(loadDatabase(broken, now).parents[SUNITA_ID]).toBeDefined();
  });
});
