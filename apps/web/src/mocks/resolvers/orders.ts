import type { Order } from "@haalchaal/contracts";
import { MockError } from "../mock-error";
import { replaceById, requireOwned, requireParent, type MockDatabase } from "../db/database";
import type { MockResolvers } from "./types";

const DECISION_STATUS = { approve: "placed", reject: "rejected", cancel: "cancelled" } as const;

export function orderResolvers(db: MockDatabase) {
  return {
    "orders.list": ({ params }, context) => {
      const record = requireParent(db, context, params.parentId);
      return {
        orders: record.orders,
        weeklySpend: {
          spentPaise: record.weeklySpentPaise,
          limitPaise: record.orderSettings.weeklyLimitPaise,
          lastWeekPaise: record.lastWeekSpentPaise,
        },
      };
    },
    "orders.decide": ({ params, body }, context) => {
      const { record, item } = requireOwned(db, context, (r) => r.orders, params.orderId, "Order");
      if (item.status !== "pending") {
        throw new MockError("CONFLICT", "This order was already decided. Refresh to see it.");
      }
      const decided: Order = { ...item, status: DECISION_STATUS[body.decision], bufferUntil: null };
      record.orders = replaceById(record.orders, decided);
      // A pending order already counts towards this week's spend; a dropped one stops counting.
      if (decided.status !== "placed") {
        record.weeklySpentPaise = Math.max(0, record.weeklySpentPaise - item.amountPaise);
      }
      return decided;
    },
    "orderSettings.get": ({ params }, context) =>
      requireParent(db, context, params.parentId).orderSettings,
    "orderSettings.update": ({ params, body }, context) => {
      const record = requireParent(db, context, params.parentId);
      record.orderSettings = { ...body, parentId: record.parent.id };
      return record.orderSettings;
    },
  } satisfies Partial<MockResolvers>;
}
