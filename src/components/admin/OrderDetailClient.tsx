"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { SimBadge } from "@/components/admin/SimBadge";
import { formatRupiah } from "@/lib/data/products";
import type { Order, OrderStatus } from "@/lib/types/order";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/types/order";

const nextStatuses: Partial<Record<OrderStatus, OrderStatus[]>> = {
  pending_payment: ["paid", "cancelled"],
  paid: ["processing", "cancelled"],
  processing: ["ready_to_ship", "cancelled"],
  ready_to_ship: ["shipped", "cancelled"],
  shipped: ["delivered"],
};

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function OrderDetailClient({ order: initial }: { order: Order }) {
  const router = useRouter();
  const [order, setOrder] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function patch(body: Record<string, unknown>) {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        setOrder(data);
        if (body.generateResi) {
          setMessage("Resi & pickup KiriminAja (simulasi) berhasil dibuat");
        }
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  const actions = nextStatuses[order.status] ?? [];

  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <section className="border border-border bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-muted uppercase">
                No. Order
              </p>
              <h2 className="font-display text-2xl font-bold">{order.orderNumber}</h2>
              <p className="mt-1 text-sm text-muted">{formatDate(order.createdAt)}</p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border text-[10px] font-bold tracking-widest text-muted uppercase">
                <tr>
                  <th className="pb-2 text-left">Produk</th>
                  <th className="pb-2 text-center">Qty</th>
                  <th className="pb-2 text-right">Harga</th>
                  <th className="pb-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id} className="border-b border-border last:border-0">
                    <td className="py-3">{item.name}</td>
                    <td className="py-3 text-center">{item.quantity}</td>
                    <td className="py-3 text-right">{formatRupiah(item.price)}</td>
                    <td className="py-3 text-right font-semibold">
                      {formatRupiah(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-1 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span>{formatRupiah(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Ongkir ({order.shipping.courierName})</span>
              <span>{formatRupiah(order.shippingCost)}</span>
            </div>
            <div className="flex justify-between font-display text-lg font-bold">
              <span>Total</span>
              <span className="text-brand-purple">{formatRupiah(order.total)}</span>
            </div>
          </div>
        </section>

        <section className="border border-border bg-white p-6">
          <h3 className="font-display text-lg font-bold uppercase">Pengiriman</h3>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-[10px] font-bold tracking-widest text-muted uppercase">
                Kurir
              </dt>
              <dd className="mt-1 font-medium">
                {order.shipping.courierName} · {order.shipping.serviceName}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold tracking-widest text-muted uppercase">
                Estimasi
              </dt>
              <dd className="mt-1">{order.shipping.estimate}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold tracking-widest text-muted uppercase">
                Berat
              </dt>
              <dd className="mt-1">{(order.weightGrams / 1000).toFixed(2)} kg</dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold tracking-widest text-muted uppercase">
                No. Resi (AWB)
              </dt>
              <dd className="mt-1 font-mono">
                {order.resiNumber ?? order.trackingNumber ?? "—"}
              </dd>
            </div>
            {order.kiriminAjaPickupNumber && (
              <div>
                <dt className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-muted uppercase">
                  Pickup ID <SimBadge />
                </dt>
                <dd className="mt-1 font-mono">{order.kiriminAjaPickupNumber}</dd>
              </div>
            )}
            {order.kiriminAjaPickupScheduled && (
              <div>
                <dt className="text-[10px] font-bold tracking-widest text-muted uppercase">
                  Jadwal Pickup
                </dt>
                <dd className="mt-1">{formatDate(order.kiriminAjaPickupScheduled)}</dd>
              </div>
            )}
            {order.kiriminAjaStatus && (
              <div className="sm:col-span-2">
                <dt className="text-[10px] font-bold tracking-widest text-muted uppercase">
                  Status KiriminAja
                </dt>
                <dd className="mt-1">{order.kiriminAjaStatus}</dd>
              </div>
            )}
          </dl>
        </section>
      </div>

      <div className="space-y-6">
        <section className="border border-border bg-white p-6">
          <h3 className="font-display text-lg font-bold uppercase">Pelanggan</h3>
          <div className="mt-4 space-y-3 text-sm">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-muted uppercase">Nama</p>
              <p className="mt-1 font-medium">{order.customer.name}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-muted uppercase">
                Telepon
              </p>
              <p className="mt-1">{order.customer.phone}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-muted uppercase">
                Alamat
              </p>
              <p className="mt-1 leading-relaxed">{order.customer.fullAddress}</p>
            </div>
          </div>
        </section>

        <section className="border border-border bg-white p-6">
          <h3 className="font-display text-lg font-bold uppercase">Pembayaran</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Metode</dt>
              <dd className="font-medium">
                {PAYMENT_METHOD_LABELS[order.paymentMethod]}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Status</dt>
              <dd className="font-medium capitalize">{order.paymentStatus}</dd>
            </div>
            {order.paidAt && (
              <div className="flex justify-between">
                <dt className="text-muted">Dibayar</dt>
                <dd>{formatDate(order.paidAt)}</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="border border-border bg-white p-6">
          <h3 className="font-display text-lg font-bold uppercase">Aksi</h3>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
            Generate resi & jadwal pickup KiriminAja. <SimBadge />
          </p>

          {message && (
            <p className="mt-3 border border-brand/30 bg-brand-light px-3 py-2 text-xs text-brand-purple">
              {message}
            </p>
          )}

          <div className="mt-4 space-y-2">
            {!order.resiNumber && order.paymentStatus === "paid" && (
              <button
                type="button"
                disabled={loading}
                onClick={() => patch({ generateResi: true })}
                className="btn-racing w-full bg-brand px-4 py-3 text-xs font-bold text-white uppercase disabled:opacity-50"
              >
                Buat Resi & Request Pickup
              </button>
            )}

            {(order.resiNumber || order.paymentStatus === "paid") && (
              <Link
                href={`/admin/orders/${order.id}/resi`}
                target="_blank"
                className="btn-racing block w-full bg-gradient-brand py-3 text-center text-xs font-bold text-white uppercase"
              >
                Cetak Resi
              </Link>
            )}

            {actions.map((status) => (
              <button
                key={status}
                type="button"
                disabled={loading}
                onClick={() => patch({ status })}
                className={`w-full border px-4 py-2.5 text-xs font-bold uppercase disabled:opacity-50 ${
                  status === "cancelled"
                    ? "border-red-200 text-red-700 hover:bg-red-50"
                    : "border-border hover:border-brand-purple hover:bg-brand-light/40"
                }`}
              >
                → {ORDER_STATUS_LABELS[status]}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
