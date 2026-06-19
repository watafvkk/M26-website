import { AdminShell } from "@/components/admin/AdminShell";
import { ReturnsAdminClient } from "@/components/admin/ReturnsAdminClient";
import { getOrders } from "@/lib/orders/store";
import { getOrdersWithReturnRequests } from "@/lib/orders/returns";

export default function AdminReturnsPage() {
  const orders = getOrdersWithReturnRequests(getOrders());

  return (
    <AdminShell
      title="Pengembalian"
      subtitle="Kelola pengajuan pengembalian dana & penukaran barang dari pembeli"
    >
      <ReturnsAdminClient initialOrders={orders} />
    </AdminShell>
  );
}
