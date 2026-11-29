import { z } from "zod";
import { Id, IsoDateTime, Paise } from "./common";

export const OrderMode = z.enum(["approve_each", "buffer", "auto"]);

export const OrderStatus = z.enum([
  "pending",
  "approved",
  "rejected",
  "placed",
  "delivered",
  "cancelled",
]);
export type OrderStatus = z.infer<typeof OrderStatus>;

export const OrderItem = z.object({
  name: z.string(),
  quantity: z.int().positive(),
  unit: z.string(),
});

export const Order = z.object({
  id: Id,
  parentId: Id,
  items: z.array(OrderItem).min(1),
  source: z.enum(["chemist", "instamart", "swiggy", "mock"]),
  amountPaise: Paise,
  mode: OrderMode,
  status: OrderStatus,
  /** For buffer mode: the order goes through at this time unless cancelled. */
  bufferUntil: IsoDateTime.nullable(),
  createdAt: IsoDateTime,
});
export type Order = z.infer<typeof Order>;

export const OrderList = z.object({
  orders: z.array(Order),
  weeklySpend: z.object({ spentPaise: Paise, limitPaise: Paise }),
});
export type OrderList = z.infer<typeof OrderList>;

export const OrderParams = z.object({ orderId: Id });

export const OrderDecisionBody = z.object({
  decision: z.enum(["approve", "reject", "cancel"]),
});
