"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { useLocale } from "@/context/locale-context";
import { formatRupiah } from "@/lib/data/products";
import { getOrderStatusLabel } from "@/lib/orders/tracking";

interface OrderStatus {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: number;
}

export function PaymentSuccessClient({ orderId }: { orderId?: string }) {
  const { t } = useLocale();
  const { user, loading: authLoading } = useAuth();
  const [orderStatus, setOrderStatus] = useState<OrderStatus | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));

  useEffect(() => {
    if (!orderId || authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    fetch(`/api/payment/status?order_id=${encodeURIComponent(orderId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setOrderStatus(data);
      })
      .finally(() => setLoading(false));
  }, [orderId, user, authLoading]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center bg-brand-light">
        <span className="text-2xl text-brand">✓</span>
      </div>
      <h1 className="mt-6 font-display text-3xl font-bold uppercase">
        {t("payment.successTitle")}
      </h1>
      {orderId && (
        <p className="mt-3 font-mono text-sm text-brand-purple">
          {orderStatus?.orderNumber ?? orderId}
        </p>
      )}
      {loading && (
        <p className="mt-2 text-xs text-muted">{t("common.loading")}</p>
      )}
      {orderStatus && (
        <p className="mt-2 text-sm text-muted">
          Status: {getOrderStatusLabel(orderStatus.status as never)} ·{" "}
          {orderStatus.paymentStatus === "paid" ? "Dibayar" : "Menunggu pembayaran"} ·{" "}
          {formatRupiah(orderStatus.total)}
        </p>
      )}
      <p className="mt-4 max-w-md text-sm text-muted">{t("payment.successMsg")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        {user && orderId && (
          <Link
            href={`/account/orders/${orderId}`}
            className="border border-brand px-6 py-3 text-xs font-bold tracking-widest text-brand uppercase hover:bg-brand-light"
          >
            Lihat Pesanan
          </Link>
        )}
        {!user && (
          <Link
            href={`/login?next=/account${orderId ? `/orders/${orderId}` : ""}`}
            className="border border-brand px-6 py-3 text-xs font-bold tracking-widest text-brand uppercase hover:bg-brand-light"
          >
            Login untuk lacak pesanan
          </Link>
        )}
        <Link
          href="/shop"
          className="border border-border px-6 py-3 text-xs font-bold tracking-widest uppercase hover:border-brand"
        >
          {t("payment.shopAgain")}
        </Link>
        <Link
          href="/"
          className="bg-brand px-6 py-3 text-xs font-bold tracking-widest text-white uppercase hover:bg-brand-dark"
        >
          {t("payment.goHome")}
        </Link>
      </div>
    </div>
  );
}
