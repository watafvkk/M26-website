import type { Order } from "@/lib/types/order";

export const RETURN_WINDOW_DAYS = 3;
export const AUTO_COMPLETE_DAYS = 3;
export const REVIEW_BUSINESS_DAYS = 3;

export const RETURN_SUBMISSION_MESSAGE =
  "Pengajuan pengembalian Anda telah diterima. Tim M26 Racing Jogja akan melakukan peninjauan dengan estimasi 3 hari kerja.";

export const RETURN_TERMS = [
  `Pengajuan pengembalian hanya dapat dilakukan maksimal ${RETURN_WINDOW_DAYS} hari sejak status pesanan terkirim oleh jasa kirim.`,
  "Produk harus belum dipasang, belum digunakan, dan kemasan masih lengkap (kecuali cacat produksi).",
  "Wajib melampirkan video unboxing dan foto (paket saat diterima, barang tidak sesuai/rusak) — maks. 10 file, ukuran wajar (foto ≤5 MB, video ≤20 MB).",
  "Sparepart custom, oli yang sudah dibuka, dan barang flash sale tidak dapat diajukan kecuali cacat produksi.",
  "Biaya ongkir pengembalian ditanggung pembeli, kecuali kesalahan pengiriman atau barang cacat dari pihak toko.",
  "M26 Racing Jogja berhak menolak pengajuan jika syarat tidak terpenuhi.",
];

export function getShippedAt(order: Order): Date | null {
  if (!order.shippedAt) return null;
  return new Date(order.shippedAt);
}

export function isWithinReturnWindow(order: Order): boolean {
  const shipped = getShippedAt(order);
  if (!shipped) return false;
  const deadline = new Date(shipped);
  deadline.setDate(deadline.getDate() + RETURN_WINDOW_DAYS);
  return new Date() <= deadline;
}

export function shouldAutoCompleteOrder(order: Order): boolean {
  if (order.receivedConfirmedAt || order.autoCompletedAt) return false;
  if (order.status !== "shipped" && order.status !== "delivered") return false;
  const shipped = getShippedAt(order);
  if (!shipped) return false;
  const deadline = new Date(shipped);
  deadline.setDate(deadline.getDate() + AUTO_COMPLETE_DAYS);
  return new Date() > deadline;
}

export function canConfirmReceived(order: Order): boolean {
  if (order.receivedConfirmedAt || order.autoCompletedAt) return false;
  if (order.paymentStatus !== "paid") return false;
  if (order.status === "cancelled" || order.status === "pending_payment") return false;
  return order.status === "shipped" || order.status === "delivered";
}

export function canRequestReturn(order: Order): boolean {
  const req = order.buyerReturnRefund;
  if (req?.status === "pending") return false;
  const status = req?.status as string | undefined;
  if (
    status === "approved_refund" ||
    status === "approved_exchange" ||
    status === "rejected" ||
    status === "approved"
  ) {
    return false;
  }
  if (order.autoCompletedAt) return false;
  if (order.paymentStatus !== "paid") return false;
  if (!order.shippedAt) return false;
  if (order.status !== "shipped" && order.status !== "delivered") return false;
  return isWithinReturnWindow(order);
}

export function getBuyerActionLabel(order: Order): string | null {
  if (order.autoCompletedAt && !order.receivedConfirmedAt) {
    return "Pesanan selesai otomatis — batas pengajuan pengembalian telah berakhir";
  }
  if (order.buyerReturnRefund) {
    const { status, type } = order.buyerReturnRefund;
    if (status === "pending") return "Pengembalian — menunggu review (est. 3 hari kerja)";
    if (status === "approved_refund") return "Pengembalian dana — disetujui";
    if (status === "approved_exchange") return "Penukaran barang — disetujui";
    if (status === "rejected") return "Pengembalian — ditolak";
    if ((status as string) === "approved") {
      return type === "refund" ? "Pengembalian dana — disetujui" : "Pengembalian — disetujui";
    }
  }
  if (order.receivedConfirmedAt) return "Pesanan dikonfirmasi diterima";
  return null;
}

/** @deprecated use RETURN_TERMS */
export const RETURN_REFUND_TERMS = RETURN_TERMS;

/** @deprecated use canRequestReturn */
export const canRequestReturnRefund = canRequestReturn;
