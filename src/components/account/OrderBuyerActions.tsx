"use client";

import { useRef, useState } from "react";
import {
  RETURN_SUBMISSION_MESSAGE,
  RETURN_TERMS,
  canConfirmReceived,
  canRequestReturn,
  getBuyerActionLabel,
} from "@/lib/orders/buyer-actions";
import { MAX_RETURN_FILES } from "@/lib/orders/return-attachments";
import { formatPickupSchedule } from "@/lib/notifications/whatsapp";
import { formatRupiah } from "@/lib/data/products";
import type { Order, ReturnAttachmentFile } from "@/lib/types/order";

interface OrderBuyerActionsProps {
  order: Order;
  onUpdated: (order: Order) => void;
}

function FileUploadBox({
  label,
  hint,
  kind,
  accept,
  files,
  allFiles,
  onAdd,
  onRemove,
  disabled,
}: {
  label: string;
  hint: string;
  kind: "video" | "image";
  accept: string;
  files: ReturnAttachmentFile[];
  allFiles: ReturnAttachmentFile[];
  onAdd: (file: ReturnAttachmentFile) => void;
  onRemove: (url: string) => void;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    setError("");

    for (const file of Array.from(fileList)) {
      if (allFiles.length >= MAX_RETURN_FILES) {
        setError(`Maksimal ${MAX_RETURN_FILES} file`);
        break;
      }

      setUploading(true);
      try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);
      formData.append("index", String(files.length + 1));
        const res = await fetch("/api/account/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal upload");
        onAdd({
          url: data.url,
          fileName: data.fileName ?? file.name,
          kind: data.kind ?? kind,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal upload");
        break;
      } finally {
        setUploading(false);
      }
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  const atLimit = allFiles.length >= MAX_RETURN_FILES;

  return (
    <div className="rounded border border-border p-3">
      <p className="text-xs font-semibold text-muted uppercase">{label}</p>
      <p className="mt-1 text-[10px] text-muted">{hint}</p>

      {files.length > 0 && (
        <ul className="mt-3 space-y-1">
          {files.map((f) => (
            <li
              key={f.url}
              className="flex items-center justify-between gap-2 border border-border bg-surface px-2 py-1.5 text-xs"
            >
              <span className="truncate font-medium">{f.fileName}</span>
              <button
                type="button"
                disabled={disabled || uploading}
                onClick={() => onRemove(f.url)}
                className="shrink-0 font-bold text-brand uppercase hover:underline disabled:opacity-50"
              >
                Hapus
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        disabled={disabled || uploading || atLimit}
        onClick={() => inputRef.current?.click()}
        className="mt-3 w-full border border-dashed border-border py-2.5 text-xs font-bold uppercase hover:border-brand disabled:opacity-50"
      >
        {uploading ? "Mengunggah..." : atLimit ? "Batas file tercapai" : "+ Tambah file"}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple
        className="hidden"
        onChange={(e) => void handleFiles(e.target.files)}
      />
      {error && <p className="mt-1 text-xs text-brand">{error}</p>}
    </div>
  );
}

export function OrderBuyerActions({ order, onUpdated }: OrderBuyerActionsProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [systemMessage, setSystemMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [attachmentFiles, setAttachmentFiles] = useState<ReturnAttachmentFile[]>([]);

  const videoFiles = attachmentFiles.filter((f) => f.kind === "video");
  const photoFiles = attachmentFiles.filter((f) => f.kind === "image");

  const actionLabel = getBuyerActionLabel(order);
  const showConfirm = canConfirmReceived(order);
  const showReturn = canRequestReturn(order);
  const attachmentsComplete = videoFiles.length > 0 && photoFiles.length > 0;

  function addFile(file: ReturnAttachmentFile) {
    setAttachmentFiles((prev) => [...prev, file]);
  }

  function removeFile(url: string) {
    setAttachmentFiles((prev) => prev.filter((f) => f.url !== url));
  }

  async function patchOrder(body: Record<string, unknown>) {
    setLoading(body.action as string);
    setError("");
    setSystemMessage("");
    try {
      const res = await fetch(`/api/account/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (!res.ok) throw new Error(data.error || "Gagal memproses");
      onUpdated(data.order);
      if (data.systemMessage) setSystemMessage(data.systemMessage);
      closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(null);
    }
  }

  function closeModal() {
    setModalOpen(false);
    setReason("");
    setTermsAccepted(false);
    setAttachmentFiles([]);
    setError("");
  }

  const latestNotification = order.buyerNotifications?.[0];

  if (!showConfirm && !showReturn && !actionLabel && !systemMessage && !latestNotification) {
    return null;
  }

  return (
    <div className="mt-6 border-t border-border pt-5">
      <h3 className="text-xs font-bold tracking-widest text-muted uppercase">
        Aksi Pembeli
      </h3>

      {actionLabel && (
        <p className="mt-2 rounded border border-brand/20 bg-brand-light px-3 py-2 text-xs text-brand-purple">
          {actionLabel}
          {order.receivedConfirmedAt && (
            <span className="mt-1 block text-[10px] text-muted">
              Dikonfirmasi:{" "}
              {new Intl.DateTimeFormat("id-ID", {
                day: "2-digit",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }).format(new Date(order.receivedConfirmedAt))}
            </span>
          )}
          {order.autoCompletedAt && !order.receivedConfirmedAt && (
            <span className="mt-1 block text-[10px] text-muted">
              Selesai otomatis:{" "}
              {new Intl.DateTimeFormat("id-ID", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              }).format(new Date(order.autoCompletedAt))}
            </span>
          )}
        </p>
      )}

      {(systemMessage || order.buyerReturnRefund?.submissionMessage) && (
        <p className="mt-2 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
          {systemMessage || order.buyerReturnRefund?.submissionMessage}
        </p>
      )}

      {order.buyerReturnRefund?.status === "rejected" && order.buyerReturnRefund.adminNote && (
        <p className="mt-2 text-xs text-brand">
          Catatan toko: {order.buyerReturnRefund.adminNote}
        </p>
      )}

      {order.buyerReturnRefund?.status === "approved_refund" && (
        <div className="mt-2 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Refund disetujui. Tim M26 Racing Jogja akan menghubungi Anda via WhatsApp untuk
          meminta nomor rekening bank atau dompet digital.
          {order.buyerNotifications?.[0]?.whatsappLink && (
            <a
              href={order.buyerNotifications[0].whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block font-bold text-brand uppercase hover:underline"
            >
              Preview WhatsApp →
            </a>
          )}
        </div>
      )}

      {order.buyerReturnRefund?.status === "approved_exchange" &&
        order.buyerReturnRefund.exchangePickup && (
          <div className="mt-2 rounded border border-brand/20 bg-brand-light px-3 py-2 text-xs text-brand-purple">
            <p className="font-bold uppercase">Pickup return — penukaran barang</p>
            <dl className="mt-2 space-y-1">
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Resi</dt>
                <dd className="font-mono font-bold">
                  {order.buyerReturnRefund.exchangePickup.resiNumber}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Pickup ID</dt>
                <dd className="font-mono">
                  {order.buyerReturnRefund.exchangePickup.kiriminAjaPickupNumber}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Jadwal</dt>
                <dd>
                  {formatPickupSchedule(
                    order.buyerReturnRefund.exchangePickup.kiriminAjaPickupScheduled,
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Ongkir pickup</dt>
                <dd>
                  {formatRupiah(order.buyerReturnRefund.exchangePickup.shippingCost)} ·
                  ditanggung penjual
                </dd>
              </div>
            </dl>
          </div>
        )}

      {(showConfirm || showReturn) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {showConfirm && (
            <button
              type="button"
              disabled={!!loading}
              onClick={() => void patchOrder({ action: "confirm_received" })}
              className="bg-brand px-4 py-2.5 text-xs font-bold tracking-wide text-white uppercase hover:bg-brand-dark disabled:opacity-50"
            >
              {loading === "confirm_received" ? "Memproses..." : "Konfirmasi Diterima"}
            </button>
          )}
          {showReturn && (
            <button
              type="button"
              disabled={!!loading}
              onClick={() => setModalOpen(true)}
              className="border border-border px-4 py-2.5 text-xs font-bold tracking-wide uppercase hover:border-brand disabled:opacity-50"
            >
              Ajukan Pengembalian
            </button>
          )}
        </div>
      )}

      {error && !modalOpen && <p className="mt-3 text-sm text-brand">{error}</p>}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
          <div
            role="dialog"
            aria-modal
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-border bg-white p-6 shadow-xl"
          >
            <h4 className="font-display text-xl font-bold uppercase">Ajukan Pengembalian</h4>
            <p className="mt-2 text-sm text-muted">Pesanan {order.orderNumber}</p>
            <p className="mt-1 text-[10px] text-muted">
              Total lampiran: {attachmentFiles.length}/{MAX_RETURN_FILES} file
            </p>

            <div className="mt-4 rounded border border-border bg-surface p-4">
              <p className="text-xs font-bold tracking-widest text-muted uppercase">
                Syarat & Ketentuan
              </p>
              <ul className="mt-3 list-inside list-disc space-y-2 text-xs text-foreground">
                {RETURN_TERMS.map((term) => (
                  <li key={term}>{term}</li>
                ))}
              </ul>
            </div>

            <div className="mt-4 space-y-3">
              <FileUploadBox
                label="Video unboxing"
                hint="MP4, WebM, atau MOV · maks. 20 MB per file"
                kind="video"
                accept="video/mp4,video/webm,video/quicktime"
                files={videoFiles}
                allFiles={attachmentFiles}
                onAdd={addFile}
                onRemove={removeFile}
                disabled={!!loading}
              />
              <FileUploadBox
                label="Foto bukti"
                hint="Paket saat diterima, barang tidak sesuai/rusak · JPG/PNG · maks. 5 MB per file · bisa lebih dari 1 foto"
                kind="image"
                accept="image/jpeg,image/png,image/webp,image/gif"
                files={photoFiles}
                allFiles={attachmentFiles}
                onAdd={addFile}
                onRemove={removeFile}
                disabled={!!loading}
              />
            </div>

            <label className="mt-4 flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-1"
              />
              <span>Saya telah membaca dan menyetujui syarat & ketentuan di atas.</span>
            </label>

            <label className="mt-4 block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">
                Alasan pengajuan
              </span>
              <textarea
                required
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Jelaskan alasan pengajuan pengembalian..."
                className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>

            {error && <p className="mt-2 text-sm text-brand">{error}</p>}

            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={closeModal}
                className="flex-1 border border-border py-3 text-xs font-bold uppercase"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={
                  !termsAccepted ||
                  !reason.trim() ||
                  !attachmentsComplete ||
                  !!loading
                }
                onClick={() =>
                  void patchOrder({
                    action: "request_return",
                    reason,
                    termsAccepted,
                    attachments: { files: attachmentFiles },
                  })
                }
                className="flex-1 bg-brand py-3 text-xs font-bold text-white uppercase disabled:opacity-50"
              >
                {loading ? "Mengirim..." : "Kirim Pengajuan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
