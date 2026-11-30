import { DEMO_CREDENTIALS, SUNITA_ID } from "@haalchaal/contracts/fixtures";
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

  it("never writes passwords to storage, yet the demo account can still sign in", () => {
    const storage = memoryStorage();
    const db = seedDatabase(now);
    db.passwords["priya@example.com"] = "typed-secret";
    saveDatabase(storage, db);

    expect(storage.getItem("haalchaal.mock-db")).not.toContain("typed-secret");
    expect(loadDatabase(storage, now).passwords).toEqual({
      [DEMO_CREDENTIALS.email]: DEMO_CREDENTIALS.password,
    });
  });

  it("falls back to seed data when the saved shape is wrong", () => {
    const storage = memoryStorage();
    const bad = { ...seedDatabase(now), admins: "nobody" };
    storage.setItem("haalchaal.mock-db", JSON.stringify(bad));
    expect(loadDatabase(storage, now).admins).toHaveLength(1);

    storage.setItem("haalchaal.mock-db", JSON.stringify({ ...seedDatabase(now), parents: [] }));
    expect(loadDatabase(storage, now).parents[SUNITA_ID]).toBeDefined();
  });

  it("falls back to seed data when storage is missing or broken", () => {
    const broken = memoryStorage();
    broken.setItem("haalchaal.mock-db", "{not json");
    expect(loadDatabase(null, now).parents[SUNITA_ID]).toBeDefined();
    expect(loadDatabase(broken, now).parents[SUNITA_ID]).toBeDefined();
  });
});
