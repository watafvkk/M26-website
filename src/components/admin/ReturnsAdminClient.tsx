"use client";

import Link from "next/link";
import { useState } from "react";
import { formatRupiah } from "@/lib/data/products";
import { formatPickupSchedule } from "@/lib/notifications/whatsapp";
import { normalizeReturnAttachments } from "@/lib/orders/return-attachments";
import { formatReturnStatus } from "@/lib/orders/returns";
import type { Order } from "@/lib/types/order";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function ReturnsAdminClient({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [feedback, setFeedback] = useState("");
  const [lastWaLink, setLastWaLink] = useState<string | null>(null);

  async function handleAction(
    orderId: string,
    action: "approve_refund" | "approve_exchange" | "reject",
  ) {
    setLoadingId(orderId);
    setFeedback("");
    setLastWaLink(null);
    try {
      const res = await fetch(`/api/admin/returns/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, adminNote: adminNote.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memproses");

      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      setAdminNote("");

      if (action === "approve_refund") {
        setFeedback(
          "Refund disetujui. Hubungi pembeli via WhatsApp untuk meminta nomor rekening bank atau dompet digital.",
        );
        setLastWaLink(data.adminWhatsAppLink ?? null);
      } else if (action === "approve_exchange") {
        const pickup = data.order?.buyerReturnRefund?.exchangePickup;
        setFeedback(
          pickup
            ? `Penukaran disetujui. Resi pickup return: ${pickup.resiNumber} · Pickup ID: ${pickup.kiriminAjaPickupNumber}`
            : "Penukaran disetujui.",
        );
        setLastWaLink(data.adminWhatsAppLink ?? null);
      } else {
        setFeedback("Pengajuan ditolak. Notifikasi WhatsApp disimulasikan ke pembeli.");
        setLastWaLink(data.adminWhatsAppLink ?? null);
      }
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoadingId(null);
    }
  }

  const pendingCount = orders.filter((o) => o.buyerReturnRefund?.status === "pending").length;

  return (
    <div>
      {feedback && (
        <div className="mb-4 rounded border border-brand/20 bg-brand-light px-4 py-3 text-sm text-brand-purple">
          <p>{feedback}</p>
          {lastWaLink && (
            <a
              href={lastWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-xs font-bold uppercase hover:underline"
            >
              Buka WhatsApp ke pembeli →
            </a>
          )}
        </div>
      )}

      <p className="mb-4 text-sm text-muted">
        {pendingCount} pengajuan menunggu tindakan · {orders.length} total riwayat pengembalian
      </p>

      {orders.length === 0 ? (
        <div className="border border-dashed border-border bg-white p-10 text-center text-muted">
          Belum ada pengajuan pengembalian.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const req = order.buyerReturnRefund!;
            const expanded = expandedId === order.id;
            const isPending = req.status === "pending";
            const pickup = req.exchangePickup;
            const attachments = normalizeReturnAttachments(req.attachments);

            return (
              <article key={order.id} className="border border-border bg-white">
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : order.id)}
                  className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-left"
                >
                  <div>
                    <p className="font-mono text-sm font-bold text-brand-purple">
                      {order.orderNumber}
                    </p>
                    <p className="mt-1 text-sm">
                      {order.customer.name} · {order.customer.phone}
                    </p>
                    <p className="mt-1 text-xs text-muted">{formatDate(req.requestedAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-lg font-bold">{formatRupiah(order.total)}</p>
                    <p
                      className={`mt-1 text-xs font-bold uppercase ${
                        isPending ? "text-brand" : "text-muted"
                      }`}
                    >
                      {formatReturnStatus(order)}
                    </p>
                  </div>
                </button>

                {expanded && (
                  <div className="border-t border-border p-5">
                    <p className="text-sm">
                      <span className="font-semibold text-muted">Alasan: </span>
                      {req.reason}
                    </p>

                    {attachments.length > 0 && (
                      <div className="mt-4">
                        <p className="text-[10px] font-bold uppercase text-muted">
                          Lampiran bukti
                        </p>
                        <ul className="mt-2 space-y-1">
                          {attachments.map((file) => (
                            <li
                              key={file.url}
                              className="flex items-center justify-between gap-3 border border-border bg-surface px-3 py-2 text-sm"
                            >
                              <span>
                                <span className="font-medium">{file.fileName}</span>
                                <span className="ml-2 text-[10px] uppercase text-muted">
                                  {file.kind === "video" ? "Video" : "Foto"}
                                </span>
                              </span>
                              <a
                                href={file.openUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="shrink-0 text-xs font-bold text-brand uppercase hover:underline"
                              >
                                Buka
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {req.status === "approved_refund" && req.refundContactRequired && (
                      <div className="mt-4 rounded border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
                        <p className="font-semibold text-amber-900">Tindakan admin — refund</p>
                        <p className="mt-1 text-xs text-amber-900">
                          Hubungi pembeli via WhatsApp untuk meminta nomor rekening bank atau
                          dompet digital (GoPay/OVO/Dana) sebelum transfer dana.
                        </p>
                        {order.buyerNotifications?.[0]?.whatsappLink && (
                          <a
                            href={order.buyerNotifications[0].whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-block text-xs font-bold text-brand uppercase hover:underline"
                          >
                            WhatsApp pembeli →
                          </a>
                        )}
                      </div>
                    )}

                    {req.status === "approved_exchange" && pickup && (
                      <div className="mt-4 rounded border border-brand/20 bg-brand-light px-4 py-3 text-sm">
                        <p className="font-semibold text-brand-purple">Pickup return — penukaran barang</p>
                        <dl className="mt-2 space-y-1 text-xs">
                          <div className="flex justify-between gap-4">
                            <dt className="text-muted">Resi baru</dt>
                            <dd className="font-mono font-bold">{pickup.resiNumber}</dd>
                          </div>
                          <div className="flex justify-between gap-4">
                            <dt className="text-muted">Pickup ID</dt>
                            <dd className="font-mono">{pickup.kiriminAjaPickupNumber}</dd>
                          </div>
                          <div className="flex justify-between gap-4">
                            <dt className="text-muted">Jadwal pickup</dt>
                            <dd>{formatPickupSchedule(pickup.kiriminAjaPickupScheduled)}</dd>
                          </div>
                          <div className="flex justify-between gap-4">
                            <dt className="text-muted">Kurir</dt>
                            <dd>
                              {pickup.courierName} · {pickup.serviceName}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-4">
                            <dt className="text-muted">Alamat pickup</dt>
                            <dd className="max-w-[60%] text-right">{pickup.pickupAddress}</dd>
                          </div>
                          <div className="flex justify-between gap-4">
                            <dt className="text-muted">Ongkir pickup</dt>
                            <dd>
                              {formatRupiah(pickup.shippingCost)} ·{" "}
                              <span className="text-brand">ditanggung penjual</span>
                            </dd>
                          </div>
                        </dl>
                        <p className="mt-2 text-[10px] text-muted">{pickup.kiriminAjaStatus}</p>
                      </div>
                    )}

                    {isPending ? (
                      <div className="mt-6 border-t border-border pt-5">
                        <label className="block text-sm">
                          <span className="text-xs font-semibold text-muted uppercase">
                            Catatan admin (opsional)
                          </span>
                          <textarea
                            rows={2}
                            value={adminNote}
                            onChange={(e) => setAdminNote(e.target.value)}
                            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
                            placeholder="Catatan untuk pembeli jika ditolak..."
                          />
                        </label>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={loadingId === order.id}
                            onClick={() => void handleAction(order.id, "approve_refund")}
                            className="bg-brand px-4 py-2.5 text-xs font-bold text-white uppercase disabled:opacity-50"
                          >
                            Setujui Pengembalian Dana
                          </button>
                          <button
                            type="button"
                            disabled={loadingId === order.id}
                            onClick={() => void handleAction(order.id, "approve_exchange")}
                            className="border border-border px-4 py-2.5 text-xs font-bold uppercase hover:border-brand disabled:opacity-50"
                          >
                            Setujui Penukaran Barang
                          </button>
                          <button
                            type="button"
                            disabled={loadingId === order.id}
                            onClick={() => void handleAction(order.id, "reject")}
                            className="border border-brand px-4 py-2.5 text-xs font-bold uppercase text-brand disabled:opacity-50"
                          >
                            Tolak Pengajuan
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 text-sm text-muted">
                        Diproses: {req.resolvedAt ? formatDate(req.resolvedAt) : "—"}
                        {req.adminNote && (
                          <p className="mt-1 text-brand">Catatan: {req.adminNote}</p>
                        )}
                      </div>
                    )}

                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="mt-4 inline-block text-xs font-bold text-brand uppercase hover:underline"
                    >
                      Lihat detail pesanan →
                    </Link>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
