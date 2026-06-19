import { Suspense } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { getOrders } from "@/lib/orders/store";
import type { OrderStatus } from "@/lib/types/order";

export const metadata = {
  title: "Pesanan — M26 Admin",
};

function filterOrders(
  orders: ReturnType<typeof getOrders>,
  status: string | undefined,
  q: string | undefined,
) {
  let filtered = orders;
  if (status && status !== "all") {
    filtered = filtered.filter((o) => o.status === (status as OrderStatus));
  }
  if (q?.trim()) {
    const term = q.toLowerCase();
    filtered = filtered.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(term) ||
        o.customer.name.toLowerCase().includes(term) ||
        o.customer.phone.includes(term) ||
        o.resiNumber?.toLowerCase().includes(term),
    );
  }
  return filtered;
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const params = await searchParams;
  const orders = filterOrders(getOrders(), params.status, params.q);

  return (
    <AdminShell
      title="Pesanan"
      subtitle="Kelola order masuk, update status, dan cetak resi pengiriman"
      actions={
        <Link
          href="/admin/orders?status=ready_to_ship"
          className="border border-brand-purple px-4 py-2.5 text-xs font-bold text-brand-purple uppercase hover:bg-brand-purple hover:text-white"
        >
          Siap Kirim
        </Link>
      }
    >
      <Suspense fallback={<p className="text-sm text-muted">Memuat...</p>}>
        <OrdersTable orders={orders} />
      </Suspense>
    </AdminShell>
  );
}
