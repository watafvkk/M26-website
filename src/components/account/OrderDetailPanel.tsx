"use client";

import { SimBadge } from "@/components/admin/SimBadge";
import { OrderBuyerActions } from "@/components/account/OrderBuyerActions";
import { OrderTrackingTimeline } from "@/components/account/OrderTrackingTimeline";
import { formatRupiah } from "@/lib/data/products";
import { getBuyerActionLabel } from "@/lib/orders/buyer-actions";
import { getOrderStatusLabel } from "@/lib/orders/tracking";
import type { Order } from "@/lib/types/order";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function OrderDetailPanel({
  order,
  onUpdated,
}: {
  order: Order;
  onUpdated: (order: Order) => void;
}) {
  const buyerLabel = getBuyerActionLabel(order);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border border-border bg-white p-5">
        <div>
          <p className="font-mono text-sm font-bold text-brand-purple">
            {order.orderNumber}
          </p>
          <p className="mt-1 text-xs text-muted">{formatDate(order.createdAt)}</p>
          {buyerLabel && (
            <p className="mt-1 text-[10px] font-semibold uppercase text-brand">
              {buyerLabel}
            </p>
          )}
        </div>
        <div className="text-right">
          <p className="font-display text-2xl font-bold">{formatRupiah(order.total)}</p>
          <p className="mt-1 text-xs font-semibold uppercase text-brand">
            {getOrderStatusLabel(order.status)}
          </p>
        </div>
      </div>

      <div className="grid gap-6 border border-border bg-white p-5 lg:grid-cols-2">
        <div>
          <h3 className="text-xs font-bold tracking-widest text-muted uppercase">
            Detail Produk
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4">
                <span>
                  {item.name} ×{item.quantity}
                </span>
                <span className="shrink-0 text-muted">
                  {formatRupiah(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Kurir</dt>
              <dd>
                {order.shipping.courierName} · {order.shipping.serviceName}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">No. Resi</dt>
              <dd className="font-mono">{order.resiNumber ?? "Belum tersedia"}</dd>
            </div>
            {order.kiriminAjaPickupNumber && (
              <div className="flex justify-between">
                <dt className="text-muted">Pickup ID</dt>
                <dd className="font-mono text-xs">{order.kiriminAjaPickupNumber}</dd>
              </div>
            )}
          </dl>

          <OrderBuyerActions order={order} onUpdated={onUpdated} />
        </div>

        <div>
          <h3 className="text-xs font-bold tracking-widest text-muted uppercase">
            Lacak Pengiriman
          </h3>
          <div className="mt-4">
            <OrderTrackingTimeline order={order} />
          </div>
          {order.kiriminAjaPickupScheduled && (
            <p className="mt-4 rounded border border-brand/20 bg-brand-light px-3 py-2 text-xs text-brand-purple">
              Estimasi pickup kurir: {formatDate(order.kiriminAjaPickupScheduled)}
              <span className="mt-1 flex items-center gap-2">
                <SimBadge />
                <span className="text-[10px] text-muted">KiriminAja</span>
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
