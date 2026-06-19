import { AdminShell } from "@/components/admin/AdminShell";
import { StaffAdminClient } from "@/components/admin/StaffAdminClient";

export default function AdminStaffPage() {
  return (
    <AdminShell
      title="Pegawai"
      subtitle="Kelola akun login staff admin toko (owner only)"
    >
      <StaffAdminClient />
    </AdminShell>
  );
}
