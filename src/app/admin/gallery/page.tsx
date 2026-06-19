import { AdminShell } from "@/components/admin/AdminShell";
import { GalleryAdminClient } from "@/components/admin/GalleryAdminClient";
import { getGalleryItems } from "@/lib/catalog/store";

export const metadata = {
  title: "Gallery — M26 Admin",
};

export default function AdminGalleryPage() {
  return (
    <AdminShell
      title="Gallery"
      subtitle="Kelola foto build & dyno yang tampil di homepage dan halaman gallery"
    >
      <GalleryAdminClient initialItems={getGalleryItems()} />
    </AdminShell>
  );
}
