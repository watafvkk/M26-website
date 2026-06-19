import "server-only";

import * as XLSX from "xlsx";
import type { Order } from "@/lib/types/order";
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/types/order";
import { formatReturnStatus } from "@/lib/orders/returns";
import {
  getExtendedOrderMetrics,
  getTopSellingProducts,
} from "@/lib/orders/report-metrics";
import { getOrders } from "@/lib/orders/store";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function returnTypeLabel(type?: string) {
  if (type === "refund") return "Refund dana";
  if (type === "exchange") return "Penukaran barang";
  return "—";
}

export function buildSalesReportWorkbook(orders: Order[] = getOrders()): Buffer {
  const metrics = getExtendedOrderMetrics(orders);
  const topProducts = getTopSellingProducts(orders);
  const paidOrders = orders.filter((o) => o.paymentStatus === "paid");
  const returnOrders = orders.filter((o) => o.buyerReturnRefund);

  const summaryRows = [
    ["Laporan Toko M26 Racing Jogja"],
    ["Diekspor", formatDate(new Date().toISOString())],
    [],
    ["METRIK", "NILAI"],
    ["Pendapatan bulan ini", metrics.revenueMonth],
    ["Pendapatan bulan lalu", metrics.revenueLastMonth],
    ["Pertumbuhan pendapatan (%)", metrics.revenueGrowthPercent],
    ["Pesanan bulan ini", metrics.ordersThisMonth],
    ["Pesanan bulan lalu", metrics.ordersLastMonth],
    ["Pesanan dibayar (bulan ini)", metrics.paidOrdersMonth],
    ["Pendapatan hari ini", metrics.revenueToday],
    ["Total pengajuan pengembalian", metrics.returnsTotal],
    ["Pengembalian bulan ini", metrics.returnsThisMonth],
    ["Pengembalian menunggu review", metrics.returnsPending],
    ["Refund disetujui", metrics.refundsApproved],
    ["Penukaran disetujui", metrics.exchangesApproved],
    ["Total nilai refund disetujui", metrics.refundAmountTotal],
    [],
    ["Produk terlaris (qty)", "Nama", "Qty", "Pendapatan"],
    ...topProducts.map((p) => ["", p.name, p.qty, p.revenue]),
  ];

  const salesRows = [
    [
      "No. Order",
      "Tanggal",
      "Pelanggan",
      "Telepon",
      "Status",
      "Pembayaran",
      "Subtotal",
      "Ongkir",
      "Total",
      "Produk",
    ],
    ...paidOrders.map((o) => [
      o.orderNumber,
      formatDate(o.createdAt),
      o.customer.name,
      o.customer.phone,
      ORDER_STATUS_LABELS[o.status],
      PAYMENT_METHOD_LABELS[o.paymentMethod],
      o.subtotal,
      o.shippingCost,
      o.total,
      o.items.map((i) => `${i.name} x${i.quantity}`).join("; "),
    ]),
  ];

  const returnRows = [
    [
      "No. Order",
      "Tanggal ajuan",
      "Pelanggan",
      "Tipe",
      "Status",
      "Alasan",
      "Nilai order",
      "Catatan admin",
    ],
    ...returnOrders.map((o) => [
      o.orderNumber,
      o.buyerReturnRefund
        ? formatDate(o.buyerReturnRefund.requestedAt)
        : "—",
      o.customer.name,
      returnTypeLabel(o.buyerReturnRefund?.type),
      formatReturnStatus(o),
      o.buyerReturnRefund?.reason ?? "—",
      o.total,
      o.buyerReturnRefund?.adminNote ?? "—",
    ]),
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet(summaryRows),
    "Ringkasan",
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet(salesRows),
    "Penjualan",
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet(returnRows),
    "Pengembalian",
  );

  return Buffer.from(
    XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as ArrayBuffer,
  );
}

export function salesReportFilename(from?: string | null, to?: string | null) {
  if (from || to) {
    const start = from?.replace(/-/g, "") ?? "awal";
    const end = to?.replace(/-/g, "") ?? "akhir";
    return `m26-laporan-${start}-${end}.xlsx`;
  }
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `m26-laporan-penjualan-${stamp}.xlsx`;
}
