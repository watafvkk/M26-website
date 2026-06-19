"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { formatRupiah } from "@/lib/data/products";
import type { Order, OrderStatus } from "@/lib/types/order";
import { ORDER_STATUS_LABELS } from "@/lib/types/order";

const statusFilters: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "pending_payment", label: "Menunggu Bayar" },
  { value: "paid", label: "Dibayar" },
  { value: "processing", label: "Diproses" },
  { value: "ready_to_ship", label: "Siap Kirim" },
  { value: "shipped", label: "Dikirim" },
  { value: "delivered", label: "Selesai" },
];

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function OrdersTable({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const activeStatus = (searchParams.get("status") ?? "all") as OrderStatus | "all";

  const applyFilters = useCallback(
    (status: OrderStatus | "all", q?: string) => {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (q?.trim()) params.set("q", q.trim());
      const qs = params.toString();
      router.push(qs ? `/admin/orders?${qs}` : "/admin/orders");
    },
    [router],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => applyFilters(f.value, query)}
              className={`border px-3 py-1.5 text-xs font-semibold transition ${
                activeStatus === f.value
                  ? "border-brand-purple bg-brand-purple text-white"
                  : "border-border bg-white text-muted hover:border-brand-purple/40"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            applyFilters(activeStatus, query);
          }}
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari no. order, nama, resi..."
            className="w-full min-w-[220px] border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-purple lg:w-72"
          />
          <button
            type="submit"
            className="shrink-0 bg-foreground px-4 py-2 text-xs font-bold tracking-wide text-white uppercase"
          >
            Cari
          </button>
        </form>
      </div>

      <div className="overflow-x-auto border border-border bg-white">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-border bg-[#faf8fd] text-[10px] font-bold tracking-widest text-muted uppercase">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Pelanggan</th>
              <th className="px-4 py-3">Kurir</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Resi</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted">
                  Tidak ada pesanan ditemukan.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-border last:border-0 hover:bg-brand-light/30"
                >
                  <td className="px-4 py-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-semibold hover:text-brand-purple"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted">
                      {formatDate(order.createdAt)}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium">{order.customer.name}</p>
                    <p className="text-xs text-muted">{order.customer.phone}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium">{order.shipping.courierName}</p>
                    <p className="text-xs text-muted">{order.shipping.serviceName}</p>
                  </td>
                  <td className="px-4 py-4 font-display font-bold">
                    {formatRupiah(order.total)}
                  </td>
                  <td className="px-4 py-4">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-4">
                    {order.resiNumber ? (
                      <span className="font-mono text-xs">{order.resiNumber}</span>
                    ) : (
                      <span className="text-xs text-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="border border-border px-2.5 py-1 text-[10px] font-bold uppercase hover:border-brand-purple"
                      >
                        Detail
                      </Link>
                      {(order.resiNumber ||
                        ["paid", "processing", "ready_to_ship", "shipped"].includes(
                          order.status,
                        )) && (
                        <Link
                          href={`/admin/orders/${order.id}/resi`}
                          target="_blank"
                          className="bg-gradient-brand px-2.5 py-1 text-[10px] font-bold text-white uppercase"
                        >
                          Cetak Resi
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted">
        Menampilkan {orders.length} pesanan
        {activeStatus !== "all" && ` · filter: ${ORDER_STATUS_LABELS[activeStatus]}`}
      </p>
    </div>
  );
}
