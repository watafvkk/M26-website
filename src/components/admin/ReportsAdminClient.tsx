"use client";

import { useCallback, useEffect, useState } from "react";
import type { OrderMetrics } from "@/lib/types/order";
import { formatRupiah } from "@/lib/data/products";
import {
  MetricsGrid,
  MetricsSecondary,
  MetricsExtended,
} from "@/components/admin/MetricsGrid";

function monthStartIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function ReportsAdminClient() {
  const [metrics, setMetrics] = useState<OrderMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [exportError, setExportError] = useState("");
  const [dateFrom, setDateFrom] = useState(monthStartIso());
  const [dateTo, setDateTo] = useState(todayIso());

  const loadMetrics = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/metrics");
      const data = await res.json();
      if (res.ok) setMetrics(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMetrics();
  }, [loadMetrics]);

  async function handleExport() {
    setDownloading(true);
    setExportError("");
    try {
      const params = new URLSearchParams();
      if (dateFrom) params.set("from", dateFrom);
      if (dateTo) params.set("to", dateTo);
      const res = await fetch(`/api/admin/reports/export?${params.toString()}`);
      if (!res.ok) throw new Error("Gagal mengunduh laporan");
      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition");
      const match = disposition?.match(/filename="(.+)"/);
      const filename = match?.[1] ?? "m26-laporan.xlsx";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setExportError("Gagal mengunduh laporan Excel. Silakan coba lagi.");
    } finally {
      setDownloading(false);
    }
  }

  if (loading || !metrics) {
    return <p className="text-sm text-muted">Memuat metrik...</p>;
  }

  return (
    <div className="space-y-8">
      <div className="border border-border bg-white p-5">
        <h2 className="font-display text-lg font-bold uppercase">Ekspor Laporan</h2>
        <p className="mt-1 text-sm text-muted">
          Unduh file Excel berisi ringkasan metrik, daftar penjualan, dan pengembalian
          barang/dana.
        </p>

        <div className="mt-4 flex flex-wrap items-end gap-4">
          <label className="block text-sm">
            <span className="text-xs font-semibold text-muted uppercase">Dari tanggal</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="mt-1 block border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
          <label className="block text-sm">
            <span className="text-xs font-semibold text-muted uppercase">Sampai tanggal</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="mt-1 block border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={downloading}
            className="bg-brand px-6 py-3 text-xs font-bold tracking-widest text-white uppercase hover:bg-brand-dark disabled:opacity-50"
          >
            {downloading ? "Menyiapkan..." : "Unduh Excel (.xlsx)"}
          </button>
        </div>
        {exportError && (
          <p className="mt-3 rounded border border-brand/30 bg-brand-light px-4 py-2 text-sm text-brand">
            {exportError}
          </p>
        )}
      </div>

      <section>
        <h2 className="mb-4 font-display text-lg font-bold uppercase">Metrik Utama</h2>
        <MetricsGrid metrics={metrics} />
        <MetricsSecondary metrics={metrics} />
        <MetricsExtended metrics={metrics} />
      </section>

      <section className="border border-border bg-white p-5 text-sm">
        <h3 className="font-display font-bold uppercase">Isi file Excel</h3>
        <ul className="mt-3 list-inside list-disc space-y-1 text-muted">
          <li>
            <strong>Ringkasan</strong> — pendapatan, pertumbuhan, pengembalian, produk
            terlaris
          </li>
          <li>
            <strong>Penjualan</strong> — order berstatus dibayar dalam rentang tanggal
          </li>
          <li>
            <strong>Pengembalian</strong> — refund &amp; penukaran barang
          </li>
        </ul>
        <p className="mt-4 text-xs text-muted">
          Total nilai refund disetujui:{" "}
          <span className="font-bold text-brand-purple">
            {formatRupiah(metrics.refundAmountTotal)}
          </span>
        </p>
      </section>
    </div>
  );
}
