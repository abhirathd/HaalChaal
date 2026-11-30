import type { MedicineDose } from "@haalchaal/contracts";
import { doseKey, requireParent, type MockDatabase, type ParentRecord } from "../db/database";
import { advanceLiveCall } from "../db/live-call";
import type { MockResolvers } from "./types";

/** Today's doses from the medicine list, so editing a medicine on Settings shows up on Today. */
function todaysDoses(record: ParentRecord): MedicineDose[] {
  const doses = record.medicines.flatMap((medicine) =>
    medicine.times.map((dueAt): MedicineDose => {
      const status = record.doseStatuses[doseKey(medicine.id, dueAt)] ?? "pending";
      return {
        medicineId: medicine.id,
        name: medicine.name,
        dose: medicine.dose,
        dueAt,
        status,
        unverified: record.parent.dementiaFlag && status !== "pending",
      };
    }),
  );
  return doses.sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}

export function todayResolvers(db: MockDatabase) {
  return {
    "today.get": ({ params }, context) => {
      const record = requireParent(db, context, params.parentId);
      advanceLiveCall(record, context.now);
      return {
        ...record.today,
        medicines: todaysDoses(record),
        openAlertCount: record.alerts.filter((alert) => alert.status === "open").length,
      };
    },
    "trends.get": ({ params, query }, context) => {
      const record = requireParent(db, context, params.parentId);
      const days = Number(query.days);
      return { parentId: record.parent.id, days, points: record.trendPoints.slice(-days) };
    },
  } satisfies Partial<MockResolvers>;
}
