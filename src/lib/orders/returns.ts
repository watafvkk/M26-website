import type { Order } from "@/lib/types/order";

export function getOrdersWithReturnRequests(orders: Order[]): Order[] {
  return orders.filter((o) => o.buyerReturnRefund);
}

export function getPendingReturnRequests(orders: Order[]): Order[] {
  return orders.filter((o) => o.buyerReturnRefund?.status === "pending");
}

export function formatReturnStatus(order: Order): string {
  const status = order.buyerReturnRefund?.status as string | undefined;
  switch (status) {
    case "pending":
      return "Menunggu review";
    case "approved_refund":
      return "Refund disetujui";
    case "approved_exchange":
      return "Penukaran disetujui";
    case "rejected":
      return "Ditolak";
    case "approved":
      return order.buyerReturnRefund?.type === "refund" ? "Refund disetujui" : "Return disetujui";
    default:
      return "—";
  }
}
