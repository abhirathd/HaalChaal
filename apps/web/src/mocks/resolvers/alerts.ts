import type { Alert } from "@haalchaal/contracts";
import { istDateTimeAfter } from "@haalchaal/contracts/fixtures";
import {
  replaceById,
  requireOwned,
  requireParent,
  type MockDatabase,
  type ParentRecord,
} from "../db/database";
import type { MockResolvers } from "./types";

/** Snippets are transcript quotes, so they disappear when transcripts are hidden. */
const present = (record: ParentRecord, alert: Alert): Alert =>
  record.parent.transcriptsVisible ? alert : { ...alert, snippet: null };

export function alertResolvers(db: MockDatabase) {
  return {
    "alerts.list": ({ params, query }, context) => {
      const record = requireParent(db, context, params.parentId);
      const alerts =
        query.status === "all"
          ? record.alerts
          : record.alerts.filter((alert) => alert.status === query.status);
      return alerts.map((alert) => present(record, alert));
    },
    "alerts.resolve": ({ params }, context) => {
      const { record, item } = requireOwned(db, context, (r) => r.alerts, params.alertId, "Alert");
      const resolved: Alert = {
        ...item,
        status: "resolved",
        resolvedAt: istDateTimeAfter(context.now.toISOString(), 0),
      };
      record.alerts = replaceById(record.alerts, resolved);
      return present(record, resolved);
    },
  } satisfies Partial<MockResolvers>;
}
