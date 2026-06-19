import { AdminShell } from "@/components/admin/AdminShell";
import { ProductsAdminClient } from "@/components/admin/ProductsAdminClient";
import { getProducts } from "@/lib/catalog/store";

export const metadata = {
  title: "Produk — M26 Admin",
};

export default function AdminProductsPage() {
  return (
    <AdminShell
      title="Produk"
      subtitle="Kelola katalog sparepart — tambah, edit, dan hapus produk"
    >
      <ProductsAdminClient initialProducts={getProducts()} />
    </AdminShell>
  );
}
