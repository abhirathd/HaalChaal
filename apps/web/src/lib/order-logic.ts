import type { Order, OrderMode, OrderStatus } from "@haalchaal/contracts";
import { formatDuration } from "@/lib/format";

/** Whole seconds left until the order goes through, never below zero. */
export const secondsUntil = (isoTime: string, nowMs: number): number =>
  Math.max(0, Math.ceil((Date.parse(isoTime) - nowMs) / 1000));

/** The line under a pending buffer order: time left, or that the order is being placed. */
export const describeCountdown = (secondsLeft: number): string =>
  secondsLeft === 0
    ? "Placing the order now"
    : `Goes through in ${formatDuration(secondsLeft)} unless you cancel`;

/** One plain sentence about how orders are approved, with a link to Settings beside it. */
export function describeOrderMode(mode: OrderMode, bufferMinutes: number): string {
  switch (mode) {
    case "approve_each":
      return "Orders wait for your approval";
    case "buffer":
      return `Orders go through after ${bufferMinutes} ${bufferMinutes === 1 ? "minute" : "minutes"} unless you cancel`;
    case "auto":
      return "Orders within your limit go through straight away";
  }
}

export type ShipmentStage = "packed" | "on_the_way" | "delivered";

export const shipmentStages: readonly { stage: ShipmentStage; label: string }[] = [
  { stage: "packed", label: "Packed" },
  { stage: "on_the_way", label: "On the way" },
  { stage: "delivered", label: "Delivered" },
];

/** Where an approved or placed order is on its way home. Other statuses are not shipments. */
export function shipmentStageOf(status: OrderStatus): ShipmentStage | null {
  switch (status) {
    case "approved":
      return "packed";
    case "placed":
      return "on_the_way";
    case "delivered":
      return "delivered";
    case "pending":
    case "rejected":
    case "cancelled":
      return null;
  }
}

const statusWords: Record<OrderStatus, string> = {
  pending: "Waiting for you",
  approved: "Approved",
  placed: "Placed",
  delivered: "Delivered",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

/** The word shown next to an order in the history list. */
export const statusWord = (status: OrderStatus): string => statusWords[status];

export interface SortedOrders {
  pending: Order | null;
  onTheirWay: Order[];
  history: Order[];
}

/** Splits orders into the one waiting for a decision, those in transit, and the finished ones. */
export function sortOrders(orders: readonly Order[]): SortedOrders {
  const newestFirst = [...orders].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return {
    pending: newestFirst.find((order) => order.status === "pending") ?? null,
    onTheirWay: newestFirst.filter((o) => o.status === "approved" || o.status === "placed"),
    history: newestFirst.filter(
      (o) => o.status === "rejected" || o.status === "cancelled" || o.status === "delivered",
    ),
  };
}

const sourceNames: Record<Order["source"], string> = {
  chemist: "Local chemist",
  instamart: "Instamart",
  swiggy: "Swiggy",
  mock: "Demo shop",
};

/** Where the order is being bought from, in words. */
export const sourceName = (source: Order["source"]): string => sourceNames[source];

/** "2 strips Metformin" for one line of an order. */
export const describeItem = (item: Order["items"][number]): string =>
  `${item.quantity} ${item.unit} ${item.name}`;

const shortDateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Kolkata",
});

/** "29 Nov" in India time. */
export const formatShortDate = (iso: string): string => shortDateFormatter.format(new Date(iso));
