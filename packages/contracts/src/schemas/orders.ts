import { z } from "zod";
import { Id, IsoDateTime, Paise } from "./common";

export const OrderMode = z.enum(["approve_each", "buffer", "auto"]);
export type OrderMode = z.infer<typeof OrderMode>;

/** What the helper may order. Medicines only in the MVP; the rest is stretch (spec §13). */
export const OrderCategory = z.enum(["medicines", "food", "groceries"]);
export type OrderCategory = z.infer<typeof OrderCategory>;

export const OrderSettingsBody = z.object({
  mode: OrderMode,
  /** Buffer mode: minutes the admin has to cancel before an order goes through. */
  bufferMinutes: z.int().min(1).max(120),
  weeklyLimitPaise: Paise,
  categories: z.array(OrderCategory).min(1),
  /** Plain-language rules the helper follows: "No sugary items (diabetes)". */
  restrictions: z.array(z.string().min(1)),
});
export type OrderSettingsBody = z.infer<typeof OrderSettingsBody>;

export const OrderSettings = OrderSettingsBody.extend({ parentId: Id });
export type OrderSettings = z.infer<typeof OrderSettings>;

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
  weeklySpend: z.object({
    spentPaise: Paise,
    limitPaise: Paise,
    /** Spend in the seven days before this week, for the change shown on Today. Absent when unknown; 0 is a real value. */
    lastWeekPaise: Paise.optional(),
  }),
});
export type OrderList = z.infer<typeof OrderList>;

export const OrderParams = z.object({ orderId: Id });

export const OrderDecisionBody = z.object({
  decision: z.enum(["approve", "reject", "cancel"]),
});
