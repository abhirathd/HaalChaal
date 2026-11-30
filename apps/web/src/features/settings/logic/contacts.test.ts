import type { EmergencyContact } from "@haalchaal/contracts";
import { describe, expect, it } from "vitest";
import {
  setAlerted,
  toShufflePeople,
  validateContact,
  withContact,
  withoutContact,
} from "./contacts";

const neighbour: EmergencyContact = {
  name: "Meera Kulkarni",
  relation: "Neighbour",
  phone: "+91 98200 11111",
  notifyOnUrgent: false,
};

describe("emergency contacts", () => {
  it("changes only the chosen contact when moved between the groups", () => {
    const other = { ...neighbour, phone: "+91 98200 22222" };
    const updated = setAlerted([neighbour, other], neighbour.phone, true);
    expect(updated.map((contact) => contact.notifyOnUrgent)).toEqual([true, false]);
  });

  it("alerts a newly added contact and trims what was typed", () => {
    const added = withContact([], { name: " Rohan ", relation: "Son", phone: " +91 98200 33333 " });
    expect(added).toEqual([
      { name: "Rohan", relation: "Son", phone: "+91 98200 33333", notifyOnUrgent: true },
    ]);
  });

  it("removes a contact by phone number", () => {
    expect(withoutContact([neighbour], neighbour.phone)).toEqual([]);
  });

  it("rejects a number that is already on the list", () => {
    const errors = validateContact({ name: "Meera", relation: "Friend", phone: neighbour.phone }, [
      neighbour,
    ]);
    expect(errors.phone).toMatch(/already/);
  });

  it("describes people for the shuffle with the phone number as the id", () => {
    expect(toShufflePeople([neighbour])).toEqual([
      { id: neighbour.phone, name: "Meera Kulkarni", detail: "Neighbour", alerted: false },
    ]);
  });
});

describe("validateContact phone matching", () => {
  it("treats a number with different spacing as the same number", () => {
    const contacts = [
      { name: "Sunita", relation: "Neighbour", phone: "+919820012345", notifyOnUrgent: true },
    ];
    const draft = { name: "Sunita", relation: "Neighbour", phone: "+91 98200-12345" };
    expect(validateContact(draft, contacts).phone).toBe("This number is already on the list.");
  });
});
