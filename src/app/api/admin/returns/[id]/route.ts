import { NextResponse } from "next/server";
import { guardAdminSession } from "@/lib/admin-auth/guard";
import { getUserById } from "@/lib/auth/store";
import {
  buildReturnApprovedExchangeMessage,
  buildReturnApprovedRefundMessage,
  buildReturnRejectedMessage,
  buildWhatsAppLink,
  formatPhoneDisplay,
  formatPickupSchedule,
} from "@/lib/notifications/whatsapp";
import { generateReturnExchangePickup } from "@/lib/orders/return-exchange";
import { getOrderById, updateOrder } from "@/lib/orders/store";
import type {
  OrderBuyerNotification,
  ReturnExchangePickup,
  ReturnRequestStatus,
} from "@/lib/types/order";

type AdminReturnAction =
  | { action: "approve_refund"; adminNote?: string }
  | { action: "approve_exchange"; adminNote?: string }
  | { action: "reject"; adminNote?: string };

function statusForAction(action: AdminReturnAction["action"]): ReturnRequestStatus {
  switch (action) {
    case "approve_refund":
      return "approved_refund";
    case "approve_exchange":
      return "approved_exchange";
    case "reject":
      return "rejected";
  }
}

function buildNotification(
  action: AdminReturnAction["action"],
  orderNumber: string,
  phone: string,
  adminNote?: string,
  exchangePickup?: ReturnExchangePickup,
): OrderBuyerNotification {
  const now = new Date().toISOString();

  if (action === "approve_refund") {
    const waText = buildReturnApprovedRefundMessage(orderNumber);
    return {
      id: `ntf-${Date.now()}`,
      type: "return_approved_refund",
      message:
        `Pengajuan pengembalian dana pesanan ${orderNumber} disetujui. ` +
        "Tim M26 Racing Jogja akan menghubungi Anda via WhatsApp untuk meminta nomor rekening bank atau dompet digital guna proses refund.",
      whatsappLink: buildWhatsAppLink(phone, waText),
      whatsappPhone: formatPhoneDisplay(phone),
      createdAt: now,
    };
  }

  if (action === "approve_exchange" && exchangePickup) {
    const scheduleLabel = formatPickupSchedule(exchangePickup.kiriminAjaPickupScheduled);
    const waText = buildReturnApprovedExchangeMessage(
      orderNumber,
      exchangePickup.resiNumber,
      exchangePickup.kiriminAjaPickupNumber,
      scheduleLabel,
      exchangePickup.pickupAddress,
    );
    return {
      id: `ntf-${Date.now()}`,
      type: "return_approved_exchange",
      message:
        `Penukaran barang pesanan ${orderNumber} disetujui. Resi pickup return: ${exchangePickup.resiNumber}. ` +
        `Kurir ${exchangePickup.courierName} dijadwalkan pickup ke alamat Anda (${scheduleLabel}). ` +
        "Biaya ongkir pickup ditanggung penjual (M26 Racing Jogja).",
      whatsappLink: buildWhatsAppLink(phone, waText),
      whatsappPhone: formatPhoneDisplay(phone),
      createdAt: now,
    };
  }

  const waText = buildReturnRejectedMessage(orderNumber, adminNote);
  return {
    id: `ntf-${Date.now()}`,
    type: "return_rejected",
    message: `Pengajuan pengembalian pesanan ${orderNumber} ditolak.${adminNote ? ` Catatan: ${adminNote}` : ""}`,
    whatsappLink: buildWhatsAppLink(phone, waText),
    whatsappPhone: formatPhoneDisplay(phone),
    createdAt: now,
  };
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { error } = await guardAdminSession();
  if (error) return error;

  const { id } = await params;
  const order = getOrderById(id);
  if (!order?.buyerReturnRefund) {
    return NextResponse.json({ error: "Pengajuan tidak ditemukan" }, { status: 404 });
  }
  if (order.buyerReturnRefund.status !== "pending") {
    return NextResponse.json(
      { error: "Pengajuan sudah diproses sebelumnya" },
      { status: 400 },
    );
  }

  let body: AdminReturnAction;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  }

  if (
    body.action !== "approve_refund" &&
    body.action !== "approve_exchange" &&
    body.action !== "reject"
  ) {
    return NextResponse.json({ error: "Aksi tidak dikenali" }, { status: 400 });
  }

  const now = new Date().toISOString();
  const user = order.userId ? getUserById(order.userId) : undefined;
  const phone = user?.phone ?? order.customer.phone;

  const exchangePickup =
    body.action === "approve_exchange" ? generateReturnExchangePickup(order) : undefined;

  const notification = buildNotification(
    body.action,
    order.orderNumber,
    phone,
    body.adminNote,
    exchangePickup,
  );

  const updated = updateOrder(order.id, {
    buyerReturnRefund: {
      ...order.buyerReturnRefund,
      status: statusForAction(body.action),
      resolvedAt: now,
      adminNote: body.adminNote?.trim() || undefined,
      exchangePickup,
      refundContactRequired: body.action === "approve_refund" ? true : undefined,
    },
    buyerNotifications: [notification, ...(order.buyerNotifications ?? [])],
  });

  return NextResponse.json({
    order: updated,
    whatsappSimulated: true,
    adminWhatsAppLink: notification.whatsappLink,
  });
}
