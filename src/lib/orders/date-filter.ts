import "server-only";

import type { Order } from "@/lib/types/order";

export function filterOrdersByDateRange(
  orders: Order[],
  from?: string | null,
  to?: string | null,
): Order[] {
  if (!from && !to) return orders;

  const start = from ? new Date(from) : null;
  const end = to ? new Date(to) : null;
  if (end) {
    end.setHours(23, 59, 59, 999);
  }

  return orders.filter((order) => {
    const created = new Date(order.createdAt).getTime();
    if (start && created < start.getTime()) return false;
    if (end && created > end.getTime()) return false;
    return true;
  });
}

export function parseReportDateParams(searchParams: URLSearchParams) {
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  return { from, to };
}
