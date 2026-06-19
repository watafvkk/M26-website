"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { OrderBuyerActions } from "@/components/account/OrderBuyerActions";
import { OrderNotifications } from "@/components/account/OrderNotifications";
import { OrderTrackingTimeline } from "@/components/account/OrderTrackingTimeline";
import { useAuth } from "@/context/auth-context";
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

export default function AccountPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadOrders = useCallback(() => {
    return fetch("/api/account/orders")
      .then((res) => res.json())
      .then((data) => setOrders(data.orders ?? []));
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?next=/account");
      return;
    }

    loadOrders().finally(() => setLoadingOrders(false));
  }, [user, authLoading, router, loadOrders]);

  function handleOrderUpdated(updated: Order) {
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
  }

  if (authLoading || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-muted">
        Memuat...
      </div>
    );
  }

  return (
    <div>
      <div className="border-b border-border bg-surface py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-brand uppercase">
                Akun Pembeli
              </p>
              <h1 className="mt-1 font-display text-4xl font-bold uppercase">
                Pesanan Saya
              </h1>
              <p className="mt-2 text-sm text-muted">
                Halo, <span className="font-medium text-foreground">{user.name}</span>
                {user.email && (
                  <>
                    {" "}
                    · <span>{user.email}</span>
                  </>
                )}
                {" "}
                · {user.phone.replace(/^62/, "0")}
              </p>
              <p className="mt-1 text-xs text-muted">
                Semua transaksi belanja online Anda di M26 Racing Jogja.
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/account/profile"
                className="border border-border px-4 py-2.5 text-xs font-bold uppercase hover:border-brand"
              >
                Profil
              </Link>
              <Link
                href="/"
                className="border border-border px-4 py-2.5 text-xs font-bold uppercase hover:border-brand"
              >
                Beranda
              </Link>
              <Link
                href="/shop"
                className="border border-border px-4 py-2.5 text-xs font-bold uppercase hover:border-brand"
              >
                Belanja
              </Link>
              <button
                type="button"
                onClick={() => void logout().then(() => router.push("/"))}
                className="border border-border px-4 py-2.5 text-xs font-bold uppercase text-muted hover:border-brand"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <OrderNotifications orders={orders} />
        {loadingOrders ? (
          <p className="text-sm text-muted">Memuat pesanan...</p>
        ) : orders.length === 0 ? (
          <div className="border border-dashed border-border bg-surface p-10 text-center">
            <p className="font-display text-2xl font-bold text-muted">Belum ada pesanan</p>
            <p className="mt-2 text-sm text-muted">
              Checkout sparepart racing dan lacak pengiriman di sini.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-block bg-brand px-8 py-3 text-xs font-bold text-white uppercase"
            >
              Mulai Belanja
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const expanded = expandedId === order.id;
              const buyerLabel = getBuyerActionLabel(order);

              return (
                <article key={order.id} className="border border-border bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                    <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : order.id)}
                    className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-4 text-left"
                  >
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
                      <p className="font-display text-lg font-bold">
                        {formatRupiah(order.total)}
                      </p>
                      <p className="mt-1 text-xs font-semibold uppercase text-brand">
                        {getOrderStatusLabel(order.status)}
                      </p>
                    </div>
                  </button>
                  <Link
                    href={`/account/orders/${order.id}`}
                    className="shrink-0 text-xs font-bold uppercase text-brand hover:underline"
                  >
                    Detail →
                  </Link>
                    </div>

                  {expanded && (
                    <div className="border-t border-border p-5">
                      <div className="grid gap-6 lg:grid-cols-2">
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
                              <dd className="font-mono">
                                {order.resiNumber ?? "Belum tersedia"}
                              </dd>
                            </div>
                            {order.kiriminAjaPickupNumber && (
                              <div className="flex justify-between">
                                <dt className="text-muted">Pickup ID</dt>
                                <dd className="font-mono text-xs">
                                  {order.kiriminAjaPickupNumber}
                                </dd>
                              </div>
                            )}
                          </dl>

                          <OrderBuyerActions
                            order={order}
                            onUpdated={handleOrderUpdated}
                          />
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
                              Estimasi pickup kurir:{" "}
                              {formatDate(order.kiriminAjaPickupScheduled)}
                              <span className="block text-[10px] text-muted">
                                (Simulasi tampilan KiriminAja)
                              </span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
