import type { Order } from "@/lib/types/order";
import { shouldAutoCompleteOrder } from "./buyer-actions";

export function applyOrderLifecycle(order: Order): Order {
  if (!shouldAutoCompleteOrder(order)) return order;

  const now = new Date().toISOString();
  return {
    ...order,
    autoCompletedAt: order.autoCompletedAt ?? now,
    status: "delivered",
    updatedAt: now,
  };
}

export function applyOrdersLifecycle(orders: Order[]): Order[] {
  let changed = false;
  const next = orders.map((order) => {
    const updated = applyOrderLifecycle(order);
    if (updated !== order) changed = true;
    return updated;
  });

  return changed ? next : orders;
}
