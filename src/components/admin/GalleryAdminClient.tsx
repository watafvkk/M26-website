"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { CatalogGalleryItem, GallerySection } from "@/lib/catalog/types";

const emptyForm = {
  section: "build" as GallerySection,
  title: "",
  subtitle: "",
  tag: "",
  specs: "",
  image: "",
};

export function GalleryAdminClient({
  initialItems,
}: {
  initialItems: CatalogGalleryItem[];
}) {
  const [items, setItems] = useState(initialItems);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState<GallerySection | "all">("all");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const res = await fetch("/api/admin/gallery");
    if (res.ok) setItems(await res.json());
  }, []);

  const visible =
    filter === "all" ? items : items.filter((i) => i.section === filter);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
  }

  function openEdit(item: CatalogGalleryItem) {
    setEditingId(item.id);
    setForm({
      section: item.section,
      title: item.title,
      subtitle: item.subtitle,
      tag: item.tag,
      specs: item.specs ?? "",
      image: item.image,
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

    try {
      const url = editingId ? `/api/admin/gallery/${editingId}` : "/api/admin/gallery";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan");

      setMessage(editingId ? "Foto diperbarui" : "Foto ditambahkan");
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
    const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessage("Foto dihapus");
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
        <div className="flex gap-2">
          {(["all", "build", "dyno"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-bold uppercase ${
                filter === key
                  ? "bg-brand-purple text-white"
                  : "border border-border bg-white text-muted"
              }`}
            >
              {key === "all" ? "Semua" : key === "build" ? "Build" : "Dyno"}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="bg-brand px-4 py-2.5 text-xs font-bold text-white uppercase hover:bg-brand-dark"
        >
          + Tambah Foto
        </button>
      </div>

      {message && (
        <p className="border border-brand/30 bg-brand-light px-4 py-2 text-sm text-brand-purple">
          {message}
        </p>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="border border-border bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold uppercase">
            {editingId ? "Edit Foto" : "Foto Baru"}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">Section</span>
              <select
                value={form.section}
                onChange={(e) =>
                  setForm({ ...form, section: e.target.value as GallerySection })
                }
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              >
                <option value="build">Build Gallery</option>
                <option value="dyno">Dyno Gallery</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">Tag</span>
              <input
                value={form.tag}
                onChange={(e) => setForm({ ...form, tag: e.target.value })}
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="text-xs font-semibold text-muted uppercase">Judul</span>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="text-xs font-semibold text-muted uppercase">Subjudul</span>
              <input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="text-xs font-semibold text-muted uppercase">Spesifikasi (opsional)</span>
              <input
                value={form.specs}
                onChange={(e) => setForm({ ...form, specs: e.target.value })}
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="text-xs font-semibold text-muted uppercase">URL Gambar</span>
              <input
                required
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <article key={item.id} className="overflow-hidden border border-border bg-white">
            <div className="relative aspect-[4/3] bg-zinc-100">
              <Image src={item.image} alt={item.title} fill className="object-cover" unoptimized />
              <span className="absolute top-2 left-2 bg-brand-purple px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                {item.section}
              </span>
            </div>
            <div className="p-4">
              <p className="text-[10px] font-bold text-brand uppercase">{item.tag}</p>
              <h3 className="mt-1 font-semibold">{item.title}</h3>
              <p className="mt-1 text-xs text-muted line-clamp-2">{item.subtitle}</p>
              <div className="mt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="text-xs font-semibold text-brand-purple hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item.id)}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Hapus
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Foto"
        message="Foto gallery ini akan dihapus permanen. Lanjutkan?"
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
