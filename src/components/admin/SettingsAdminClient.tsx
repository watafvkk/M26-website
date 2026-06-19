"use client";

import { useEffect, useState } from "react";
import { SimBadge } from "@/components/admin/SimBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { PromoSetting, ShopSettings } from "@/lib/settings/types";

const emptyPromo: Omit<PromoSetting, "id"> = {
  code: "",
  label: "",
  description: "",
  discountType: "percent",
  discountValue: 10,
  minPurchase: 0,
  enabled: true,
  startsAt: "",
  endsAt: "",
};

export function SettingsAdminClient({
  initialSettings,
}: {
  initialSettings: ShopSettings;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [promoForm, setPromoForm] = useState(emptyPromo);
  const [showPromoForm, setShowPromoForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deletePromoId, setDeletePromoId] = useState<string | null>(null);

  async function save(next: ShopSettings) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan");
      setSettings(data);
      setMessage("Pengaturan disimpan");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setLoading(false);
    }
  }

  function togglePayment(id: string) {
    const next = {
      ...settings,
      paymentMethods: settings.paymentMethods.map((m) =>
        m.id === id ? { ...m, enabled: !m.enabled } : m,
      ),
    };
    setSettings(next);
    void save(next);
  }

  function toggleCourier(id: string) {
    const next = {
      ...settings,
      couriers: settings.couriers.map((c) =>
        c.id === id ? { ...c, enabled: !c.enabled } : c,
      ),
    };
    setSettings(next);
    void save(next);
  }

  function addPromo(e: React.FormEvent) {
    e.preventDefault();
    const promo: PromoSetting = {
      ...promoForm,
      id: `promo-${Date.now()}`,
      code: promoForm.code.trim().toUpperCase(),
      startsAt: promoForm.startsAt || undefined,
      endsAt: promoForm.endsAt || undefined,
    };
    const next = { ...settings, promos: [promo, ...settings.promos] };
    setSettings(next);
    setShowPromoForm(false);
    setPromoForm(emptyPromo);
    void save(next);
  }

  function togglePromo(id: string) {
    const next = {
      ...settings,
      promos: settings.promos.map((p) =>
        p.id === id ? { ...p, enabled: !p.enabled } : p,
      ),
    };
    setSettings(next);
    void save(next);
  }

  function removePromo(id: string) {
    const next = { ...settings, promos: settings.promos.filter((p) => p.id !== id) };
    setSettings(next);
    void save(next);
  }

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(t);
  }, [message]);

  return (
    <div className="space-y-8">
      {message && (
        <p className="border border-brand/30 bg-brand-light px-4 py-2 text-sm text-brand-purple">
          {message}
        </p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <section className="border border-border bg-white p-6">
        <h2 className="font-display text-lg font-bold uppercase">Metode Pembayaran</h2>
        <p className="mt-1 text-sm text-muted">
          Aktifkan atau nonaktifkan metode yang muncul di checkout.
        </p>
        <ul className="mt-4 space-y-3">
          {settings.paymentMethods.map((m) => (
            <li
              key={m.id}
              className="flex items-center justify-between border border-border px-4 py-3"
            >
              <div>
                <p className="font-medium">{m.label}</p>
                <p className="text-xs text-muted">{m.desc}</p>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => togglePayment(m.id)}
                className={`px-3 py-1.5 text-xs font-bold uppercase ${
                  m.enabled
                    ? "bg-brand text-white"
                    : "border border-border text-muted"
                }`}
              >
                {m.enabled ? "Aktif" : "Nonaktif"}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="border border-border bg-white p-6">
        <h2 className="font-display text-lg font-bold uppercase">Jasa Pengiriman</h2>
        <p className="mt-1 text-sm text-muted">
          Kurir yang nonaktif tidak akan muncul di halaman checkout.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {settings.couriers.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between border border-border px-4 py-3"
            >
              <p className="font-medium">{c.label}</p>
              <button
                type="button"
                disabled={loading}
                onClick={() => toggleCourier(c.id)}
                className={`px-3 py-1.5 text-xs font-bold uppercase ${
                  c.enabled
                    ? "bg-brand text-white"
                    : "border border-border text-muted"
                }`}
              >
                {c.enabled ? "Aktif" : "Nonaktif"}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="border border-border bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold uppercase">Promo & Diskon</h2>
            <p className="mt-1 text-sm text-muted">
              Buat kode promo untuk pelanggan di checkout.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPromoForm(true)}
            className="bg-brand px-4 py-2.5 text-xs font-bold text-white uppercase"
          >
            + Tambah Promo
          </button>
        </div>

        {showPromoForm && (
          <form onSubmit={addPromo} className="mt-4 border border-dashed border-border p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm">
                <span className="text-xs font-semibold text-muted uppercase">Kode</span>
                <input
                  required
                  value={promoForm.code}
                  onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value })}
                  className="mt-1 w-full border border-border px-3 py-2 text-sm uppercase"
                />
              </label>
              <label className="text-sm">
                <span className="text-xs font-semibold text-muted uppercase">Label</span>
                <input
                  required
                  value={promoForm.label}
                  onChange={(e) => setPromoForm({ ...promoForm, label: e.target.value })}
                  className="mt-1 w-full border border-border px-3 py-2 text-sm"
                />
              </label>
              <label className="text-sm sm:col-span-2">
                <span className="text-xs font-semibold text-muted uppercase">Deskripsi</span>
                <input
                  value={promoForm.description}
                  onChange={(e) =>
                    setPromoForm({ ...promoForm, description: e.target.value })
                  }
                  className="mt-1 w-full border border-border px-3 py-2 text-sm"
                />
              </label>
              <label className="text-sm">
                <span className="text-xs font-semibold text-muted uppercase">Tipe Diskon</span>
                <select
                  value={promoForm.discountType}
                  onChange={(e) =>
                    setPromoForm({
                      ...promoForm,
                      discountType: e.target.value as "percent" | "fixed",
                    })
                  }
                  className="mt-1 w-full border border-border px-3 py-2 text-sm"
                >
                  <option value="percent">Persen (%)</option>
                  <option value="fixed">Nominal (Rp)</option>
                </select>
              </label>
              <label className="text-sm">
                <span className="text-xs font-semibold text-muted uppercase">Nilai Diskon</span>
                <input
                  type="number"
                  min="1"
                  required
                  value={promoForm.discountValue}
                  onChange={(e) =>
                    setPromoForm({ ...promoForm, discountValue: Number(e.target.value) })
                  }
                  className="mt-1 w-full border border-border px-3 py-2 text-sm"
                />
              </label>
              <label className="text-sm">
                <span className="text-xs font-semibold text-muted uppercase">Min. Belanja (Rp)</span>
                <input
                  type="number"
                  min="0"
                  value={promoForm.minPurchase}
                  onChange={(e) =>
                    setPromoForm({ ...promoForm, minPurchase: Number(e.target.value) })
                  }
                  className="mt-1 w-full border border-border px-3 py-2 text-sm"
                />
              </label>
              <label className="text-sm">
                <span className="text-xs font-semibold text-muted uppercase">Mulai (opsional)</span>
                <input
                  type="date"
                  value={promoForm.startsAt}
                  onChange={(e) => setPromoForm({ ...promoForm, startsAt: e.target.value })}
                  className="mt-1 w-full border border-border px-3 py-2 text-sm"
                />
              </label>
              <label className="text-sm">
                <span className="text-xs font-semibold text-muted uppercase">Berakhir (opsional)</span>
                <input
                  type="date"
                  value={promoForm.endsAt}
                  onChange={(e) => setPromoForm({ ...promoForm, endsAt: e.target.value })}
                  className="mt-1 w-full border border-border px-3 py-2 text-sm"
                />
              </label>
            </div>
            <div className="mt-4 flex gap-3">
              <button
                type="submit"
                className="bg-brand px-4 py-2 text-xs font-bold text-white uppercase"
              >
                Simpan Promo
              </button>
              <button
                type="button"
                onClick={() => setShowPromoForm(false)}
                className="border border-border px-4 py-2 text-xs font-bold uppercase"
              >
                Batal
              </button>
            </div>
          </form>
        )}

        <ul className="mt-4 space-y-3">
          {settings.promos.length === 0 && (
            <p className="text-sm text-muted">Belum ada promo aktif.</p>
          )}
          {settings.promos.map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 border border-border px-4 py-3"
            >
              <div>
                <p className="font-mono font-bold text-brand-purple">{p.code}</p>
                <p className="text-sm">{p.label}</p>
                <p className="text-xs text-muted">
                  {p.discountType === "percent"
                    ? `${p.discountValue}%`
                    : `Rp ${p.discountValue.toLocaleString("id-ID")}`}
                  {p.minPurchase > 0 &&
                    ` · min. Rp ${p.minPurchase.toLocaleString("id-ID")}`}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => togglePromo(p.id)}
                  className={`px-3 py-1.5 text-xs font-bold uppercase ${
                    p.enabled ? "bg-brand text-white" : "border border-border text-muted"
                  }`}
                >
                  {p.enabled ? "Aktif" : "Nonaktif"}
                </button>
                <button
                  type="button"
                  onClick={() => setDeletePromoId(p.id)}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Hapus
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border border-zinc-200 bg-zinc-50 p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-lg font-bold uppercase">Resi & Pickup</h2>
          <SimBadge />
        </div>
        <div className="mt-3 space-y-2 text-sm text-muted">
          <p>
            Nomor resi, pickup ID, dan jadwal kurir di admin adalah simulasi tampilan
            ala KiriminAja — bukan integrasi API sungguhan.
          </p>
          <p className="text-xs">
            Admin generate resi dari detail pesanan; pembeli melihat tracking di halaman{" "}
            <strong>/account</strong> setelah login.
          </p>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(deletePromoId)}
        title="Hapus Promo"
        message="Kode promo ini akan dihapus permanen. Lanjutkan?"
        confirmLabel="Hapus"
        destructive
        onConfirm={() => {
          if (deletePromoId) removePromo(deletePromoId);
          setDeletePromoId(null);
        }}
        onCancel={() => setDeletePromoId(null)}
      />
    </div>
  );
}
