"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { Product, ProductCategory } from "@/lib/data/products";
import { categoryLabels, formatRupiah } from "@/lib/data/products";
import { productCategories } from "@/lib/catalog/seed-products";

const emptyForm = {
  name: "",
  brand: "",
  category: "cvt" as ProductCategory,
  price: "",
  originalPrice: "",
  description: "",
  specs: "",
  stock: "",
  badge: "",
  compatible: "",
  image: "",
};

export function ProductsAdminClient({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const res = await fetch("/api/admin/products");
    if (res.ok) setProducts(await res.json());
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
  }

  function openEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : "",
      description: product.description,
      specs: product.specs.join(", "),
      stock: String(product.stock),
      badge: product.badge ?? "",
      compatible: product.compatible.join(", "),
      image: product.image,
    });
    setShowForm(true);
    setError("");
  }

  async function handleUpload(file: File) {
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload gagal");
      setForm((f) => ({ ...f, image: data.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload gagal");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      category: form.category,
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
      description: form.description.trim(),
      specs: form.specs.split(",").map((s) => s.trim()).filter(Boolean),
      stock: Number(form.stock) || 0,
      badge: form.badge.trim() || undefined,
      compatible: form.compatible.split(",").map((s) => s.trim()).filter(Boolean),
      image: form.image.trim() || "/images/products/roller.jpg",
    };

    try {
      const url = editingId ? `/api/admin/products/${editingId}` : "/api/admin/products";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan");

      setMessage(editingId ? "Produk diperbarui" : "Produk ditambahkan");
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessage("Produk dihapus");
      await reload();
    }
  }

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(t);
  }, [message]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{products.length} produk di katalog</p>
        <button
          type="button"
          onClick={openCreate}
          className="bg-brand px-4 py-2.5 text-xs font-bold text-white uppercase hover:bg-brand-dark"
        >
          + Tambah Produk
        </button>
      </div>

      {message && (
        <p className="border border-brand/30 bg-brand-light px-4 py-2 text-sm text-brand-purple">
          {message}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="border border-border bg-white p-6 shadow-sm"
        >
          <h2 className="font-display text-lg font-bold uppercase">
            {editingId ? "Edit Produk" : "Produk Baru"}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">Nama</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">Brand</span>
              <input
                required
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">Kategori</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as ProductCategory })
                }
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              >
                {productCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {categoryLabels[cat]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">Stok</span>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">Harga (Rp)</span>
              <input
                required
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">Harga Coret (opsional)</span>
              <input
                type="number"
                min="0"
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="text-xs font-semibold text-muted uppercase">Deskripsi</span>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="text-xs font-semibold text-muted uppercase">Spesifikasi (pisahkan koma)</span>
              <input
                value={form.specs}
                onChange={(e) => setForm({ ...form, specs: e.target.value })}
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="text-xs font-semibold text-muted uppercase">Kompatibel (pisahkan koma)</span>
              <input
                value={form.compatible}
                onChange={(e) => setForm({ ...form, compatible: e.target.value })}
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">Badge (opsional)</span>
              <input
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                placeholder="Best Seller, Hot, Limited"
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">URL Gambar</span>
              <input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="/images/products/... atau /uploads/..."
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="text-xs font-semibold text-muted uppercase">Upload Gambar</span>
              <input
                type="file"
                accept="image/*"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUpload(file);
                }}
                className="mt-1 block w-full text-sm"
              />
              {form.image && (
                <div className="relative mt-2 h-24 w-24 overflow-hidden border border-border">
                  <Image src={form.image} alt="Preview" fill className="object-cover" unoptimized />
                </div>
              )}
            </label>
          </div>

          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

          <div className="mt-6 flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="bg-brand px-5 py-2.5 text-xs font-bold text-white uppercase disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Simpan"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="border border-border px-5 py-2.5 text-xs font-bold uppercase"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto border border-border bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-border bg-surface text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Produk</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Harga</th>
              <th className="px-4 py-3">Stok</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden bg-zinc-100">
                      <Image src={p.image} alt={p.name} fill className="object-cover" unoptimized />
                    </div>
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted">{p.brand}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">{categoryLabels[p.category]}</td>
                <td className="px-4 py-3">{formatRupiah(p.price)}</td>
                <td className="px-4 py-3">{p.stock}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="text-xs font-semibold text-brand-purple hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p.id)}
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Produk"
        message="Produk ini akan dihapus permanen. Lanjutkan?"
        confirmLabel="Hapus"
        destructive
        onConfirm={() => {
          if (deleteTarget) void handleDelete(deleteTarget);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
