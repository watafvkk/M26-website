import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsAdminClient } from "@/components/admin/SettingsAdminClient";
import { getShopSettings } from "@/lib/settings/store";

export const metadata = {
  title: "Pengaturan Toko — M26 Admin",
};

export default function AdminSettingsPage() {
  return (
    <AdminShell
      title="Pengaturan Toko"
      subtitle="Metode pembayaran, jasa kirim, promo, dan info integrasi resi"
    >
      <SettingsAdminClient initialSettings={getShopSettings()} />
    </AdminShell>
  );
}
