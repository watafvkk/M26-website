"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/context/admin-auth-context";
import type { SiteBranding } from "@/lib/settings/types";

export function BrandingAdminClient() {
  const { staff: currentStaff } = useAdminAuth();
  const [form, setForm] = useState<SiteBranding | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/branding");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal memuat");
        setForm(data.branding);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    setFeedback("");
    try {
      const res = await fetch("/api/admin/branding", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan");
      setForm(data.branding);
      setFeedback("Branding website berhasil disimpan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  if (currentStaff?.role !== "owner") {
    return (
      <div className="border border-border bg-white p-8 text-center text-muted">
        Hanya owner yang dapat mengubah nama dan tagline website.
      </div>
    );
  }

  if (loading || !form) {
    return <p className="text-sm text-muted">Memuat...</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6 border border-border bg-white p-6">
      {feedback && (
        <p className="rounded border border-brand/20 bg-brand-light px-4 py-3 text-sm text-brand-purple">
          {feedback}
        </p>
      )}
      {error && (
        <p className="rounded border border-brand/30 bg-brand-light px-4 py-3 text-sm text-brand">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm sm:col-span-2">
          <span className="text-xs font-semibold text-muted uppercase">Nama Website</span>
          <input
            required
            value={form.siteName}
            onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            placeholder="M26 Racing Jogja"
          />
        </label>
        <label className="block text-sm">
          <span className="text-xs font-semibold text-muted uppercase">Nama Singkat</span>
          <input
            required
            value={form.shortName}
            onChange={(e) => setForm({ ...form, shortName: e.target.value })}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            placeholder="M26"
          />
        </label>
        <label className="block text-sm">
          <span className="text-xs font-semibold text-muted uppercase">Tagline (Indonesia)</span>
          <input
            required
            value={form.taglineId}
            onChange={(e) => setForm({ ...form, taglineId: e.target.value })}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            placeholder="Racing Performance"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-xs font-semibold text-muted uppercase">Tagline (English)</span>
          <input
            required
            value={form.taglineEn}
            onChange={(e) => setForm({ ...form, taglineEn: e.target.value })}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            placeholder="Racing Performance"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-xs font-semibold text-muted uppercase">Tentang / Deskripsi (Indonesia)</span>
          <textarea
            required
            rows={4}
            value={form.aboutId}
            onChange={(e) => setForm({ ...form, aboutId: e.target.value })}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-xs font-semibold text-muted uppercase">Tentang / Deskripsi (English)</span>
          <textarea
            required
            rows={4}
            value={form.aboutEn}
            onChange={(e) => setForm({ ...form, aboutEn: e.target.value })}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </label>
      </div>

      <div>
        <h3 className="font-display text-sm font-bold uppercase">Kontak & Lokasi</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm sm:col-span-2">
            <span className="text-xs font-semibold text-muted uppercase">Nama Lokasi</span>
            <input
              required
              value={form.locationName}
              onChange={(e) => setForm({ ...form, locationName: e.target.value })}
              className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="text-xs font-semibold text-muted uppercase">Alamat Lengkap</span>
            <textarea
              required
              rows={2}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="text-xs font-semibold text-muted uppercase">URL Google Maps</span>
            <input
              required
              type="url"
              value={form.mapsUrl}
              onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
              className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
          <label className="block text-sm">
            <span className="text-xs font-semibold text-muted uppercase">Jam Operasional</span>
            <input
              required
              value={form.hours}
              onChange={(e) => setForm({ ...form, hours: e.target.value })}
              className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
          <label className="block text-sm">
            <span className="text-xs font-semibold text-muted uppercase">WhatsApp (62xxx)</span>
            <input
              required
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="628985919102"
              className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
          <label className="block text-sm">
            <span className="text-xs font-semibold text-muted uppercase">Instagram</span>
            <input
              required
              value={form.instagram}
              onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              placeholder="@m26racing"
              className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
          <label className="block text-sm">
            <span className="text-xs font-semibold text-muted uppercase">URL Instagram</span>
            <input
              required
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="bg-brand px-6 py-2.5 text-xs font-bold text-white uppercase disabled:opacity-50"
      >
        {saving ? "Menyimpan..." : "Simpan Branding"}
      </button>
    </form>
  );
}
