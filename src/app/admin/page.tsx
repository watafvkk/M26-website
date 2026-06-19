import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { MetricsGrid, MetricsSecondary, MetricsExtended } from "@/components/admin/MetricsGrid";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { formatRupiah } from "@/lib/data/products";
import { getOrderMetrics, getOrders } from "@/lib/orders/store";

export const metadata = {
  title: "Admin Dashboard — M26 Racing",
};

export default function AdminDashboardPage() {
  const orders = getOrders();
  const metrics = getOrderMetrics(orders);
  const recent = orders.slice(0, 5);

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Ringkasan pesanan & performa toko M26 Racing"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/reports"
            className="btn-racing border border-brand px-5 py-2.5 text-xs font-bold text-brand uppercase"
          >
            Laporan Excel
          </Link>
          <Link
            href="/admin/orders"
            className="btn-racing bg-gradient-brand px-5 py-2.5 text-xs font-bold text-white uppercase"
          >
            Lihat Semua Pesanan
          </Link>
        </div>
      }
    >
      <MetricsGrid metrics={metrics} />
      <MetricsSecondary metrics={metrics} />
      <MetricsExtended metrics={metrics} />

      <section className="mt-8 border border-border bg-white">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-display text-lg font-bold uppercase">
            Pesanan Terbaru
          </h2>
          <Link href="/admin/orders" className="text-xs font-semibold text-brand-purple hover:underline">
            Lihat semua →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-[#faf8fd] text-[10px] font-bold tracking-widest text-muted uppercase">
              <tr>
                <th className="px-5 py-3 text-left">Order</th>
                <th className="px-5 py-3 text-left">Pelanggan</th>
                <th className="px-5 py-3 text-left">Total</th>
                <th className="px-5 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((order) => (
                <tr key={order.id} className="border-t border-border">
                  <td className="px-5 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-semibold hover:text-brand-purple"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-5 py-3">{order.customer.name}</td>
                  <td className="px-5 py-3 font-display font-bold">
                    {formatRupiah(order.total)}
                  </td>
                  <td className="px-5 py-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
