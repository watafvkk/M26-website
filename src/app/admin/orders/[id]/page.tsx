import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrderDetailClient } from "@/components/admin/OrderDetailClient";
import { getOrderById } from "@/lib/orders/store";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getOrderById(id);
  return { title: order ? `${order.orderNumber} — Admin` : "Order — Admin" };
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getOrderById(id);
  if (!order) notFound();

  return (
    <AdminShell
      title={order.orderNumber}
      subtitle={`Pesanan · ${order.customer.name}`}
      actions={
        <div className="flex gap-2">
          <Link
            href="/admin/orders"
            className="border border-border bg-white px-4 py-2.5 text-xs font-bold uppercase"
          >
            ← Daftar Order
          </Link>
          <Link
            href={`/admin/orders/${order.id}/resi?autoprint=1`}
            target="_blank"
            className="btn-racing bg-gradient-brand px-4 py-2.5 text-xs font-bold text-white uppercase"
          >
            Cetak Resi
          </Link>
        </div>
      }
    >
      <OrderDetailClient order={order} />
    </AdminShell>
  );
}
