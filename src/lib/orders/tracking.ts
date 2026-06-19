import type { Order, OrderStatus } from "@/lib/types/order";
import { ORDER_STATUS_LABELS } from "@/lib/types/order";

export interface TrackingStep {
  key: string;
  label: string;
  done: boolean;
  active: boolean;
  timestamp?: string;
}

const STATUS_RANK: Record<OrderStatus, number> = {
  pending_payment: 0,
  paid: 1,
  processing: 2,
  ready_to_ship: 3,
  shipped: 4,
  delivered: 5,
  cancelled: -1,
};

export function getTrackingSteps(order: Order): TrackingStep[] {
  if (order.status === "cancelled") {
    return [
      {
        key: "cancelled",
        label: "Pesanan dibatalkan",
        done: true,
        active: true,
        timestamp: order.updatedAt,
      },
    ];
  }

  const rank = STATUS_RANK[order.status];
  const resiLabel = order.resiNumber
    ? `Resi ${order.resiNumber} — menunggu pickup kurir`
    : "Menunggu nomor resi & pickup kurir";

  const milestones = [
    { key: "created", label: "Pesanan dibuat", stepRank: 0, timestamp: order.createdAt },
    { key: "paid", label: "Pembayaran diterima", stepRank: 1, timestamp: order.paidAt },
    { key: "processing", label: "Diproses di M26 Racing", stepRank: 2 },
    { key: "pickup", label: resiLabel, stepRank: 3, timestamp: order.kiriminAjaPickupScheduled },
    {
      key: "shipped",
      label: `${order.shipping.courierName} — paket dalam perjalanan`,
      stepRank: 4,
      timestamp: order.shippedAt,
    },
    {
      key: "delivered",
      label: order.receivedConfirmedAt
        ? "Paket dikonfirmasi diterima pembeli"
        : "Paket diterima",
      stepRank: 5,
      timestamp: order.receivedConfirmedAt ?? order.updatedAt,
    },
  ];

  return milestones.map((m) => ({
    key: m.key,
    label: m.label,
    timestamp: m.timestamp,
    done: rank >= m.stepRank,
    active: rank + 1 === m.stepRank || (rank === m.stepRank && rank < 5),
  }));
}

export function getOrderStatusLabel(status: OrderStatus) {
  return ORDER_STATUS_LABELS[status];
}
