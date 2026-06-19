"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { OrderDetailPanel } from "@/components/account/OrderDetailPanel";
import { useAuth } from "@/context/auth-context";
import type { Order } from "@/lib/types/order";

export default function OrderDetailPageClient({ orderId }: { orderId: string }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrder = useCallback(async () => {
    const res = await fetch(`/api/account/orders/${orderId}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Pesanan tidak ditemukan");
    setOrder(data.order);
  }, [orderId]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace(`/login?next=/account/orders/${orderId}`);
      return;
    }
    loadOrder()
      .catch((err) => setError(err instanceof Error ? err.message : "Gagal memuat"))
      .finally(() => setLoading(false));
  }, [user, authLoading, router, orderId, loadOrder]);

  if (authLoading || !user || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-muted">
        Memuat...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="font-display text-2xl font-bold">{error || "Pesanan tidak ditemukan"}</p>
        <Link
          href="/account"
          className="mt-6 inline-block bg-brand px-8 py-3 text-xs font-bold text-white uppercase"
        >
          Kembali ke Pesanan Saya
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/account"
        className="text-xs font-bold uppercase text-brand hover:underline"
      >
        ← Pesanan Saya
      </Link>
      <h1 className="mt-4 font-display text-3xl font-bold uppercase">Detail Pesanan</h1>
      <div className="mt-8">
        <OrderDetailPanel order={order} onUpdated={setOrder} />
      </div>
    </div>
  );
}
