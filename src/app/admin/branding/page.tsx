import { AdminShell } from "@/components/admin/AdminShell";
import { BrandingAdminClient } from "@/components/admin/BrandingAdminClient";

export const metadata = {
  title: "Branding Website — M26 Admin",
};

export default function AdminBrandingPage() {
  return (
    <AdminShell
      title="Branding Website"
      subtitle="Ubah nama website, tagline, deskripsi, dan informasi kontak"
    >
      <BrandingAdminClient />
    </AdminShell>
  );
}
