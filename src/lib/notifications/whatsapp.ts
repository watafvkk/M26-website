export function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const normalized = normalizeWhatsAppPhone(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function formatPhoneDisplay(phone: string): string {
  const normalized = normalizeWhatsAppPhone(phone);
  if (normalized.startsWith("62")) {
    return `0${normalized.slice(2)}`;
  }
  return phone;
}

export function buildReturnApprovedRefundMessage(orderNumber: string): string {
  return `[M26 Racing Jogja] Pengajuan pengembalian dana pesanan ${orderNumber} DISETUJUI. Mohon balas pesan ini dengan nomor rekening bank atau dompet digital (GoPay/OVO/Dana) atas nama pemilik akun untuk proses refund. Terima kasih.`;
}

export function buildReturnApprovedExchangeMessage(
  orderNumber: string,
  resi: string,
  pickupId: string,
  pickupAt: string,
  address: string,
): string {
  return `[M26 Racing Jogja] Penukaran barang pesanan ${orderNumber} DISETUJUI. Kurir akan pickup barang return ke alamat Anda. Resi: ${resi} | Pickup ID: ${pickupId} | Jadwal: ${pickupAt} | Alamat: ${address}. Ongkir pickup ditanggung M26 Racing Jogja (penjual). Siapkan paket untuk diambil kurir.`;
}

export function buildReturnRejectedMessage(orderNumber: string, note?: string): string {
  const extra = note ? ` Catatan: ${note}` : "";
  return `[M26 Racing Jogja] Pengajuan pengembalian pesanan ${orderNumber} DITOLAK.${extra}`;
}

export function buildReturnSubmittedMessage(orderNumber: string): string {
  return `[M26 Racing Jogja] Pengajuan pengembalian pesanan ${orderNumber} telah diterima. Peninjauan estimasi 3 hari kerja.`;
}

export function formatPickupSchedule(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
