import type { Order } from "@/lib/types/order";
import { getOrdersByUserId } from "@/lib/orders/store";

const RATEABLE_STATUSES = new Set<Order["status"]>(["delivered", "shipped"]);

/** Pembeli hanya boleh rate produk yang sudah dibayar & dikirim/diterima */
export function userCanRateProduct(userId: string, productId: string): boolean {
  return getOrdersByUserId(userId).some(
    (order) =>
      order.paymentStatus === "paid" &&
      (RATEABLE_STATUSES.has(order.status) ||
        Boolean(order.receivedConfirmedAt) ||
        Boolean(order.autoCompletedAt)) &&
      order.items.some((item) => item.id === productId),
  );
}
