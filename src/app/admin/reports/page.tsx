import { AdminShell } from "@/components/admin/AdminShell";
import { ReportsAdminClient } from "@/components/admin/ReportsAdminClient";

export const metadata = {
  title: "Laporan & Metrik — M26 Admin",
};

export default function AdminReportsPage() {
  return (
    <AdminShell
      title="Laporan & Metrik"
      subtitle="Pendapatan, penjualan, pengembalian, dan ekspor Excel"
    >
      <ReportsAdminClient />
    </AdminShell>
  );
}
