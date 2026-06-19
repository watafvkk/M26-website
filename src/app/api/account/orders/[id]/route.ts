import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/get-session";
import {
  buildReturnSubmittedMessage,
  buildWhatsAppLink,
  formatPhoneDisplay,
} from "@/lib/notifications/whatsapp";
import {
  RETURN_SUBMISSION_MESSAGE,
  canConfirmReceived,
  canRequestReturn,
} from "@/lib/orders/buyer-actions";
import { validateReturnAttachments } from "@/lib/orders/return-attachments";
import { getOrderById, updateOrder } from "@/lib/orders/store";
import type {
  BuyerReturnRefundRequest,
  OrderBuyerNotification,
  ReturnRequestAttachments,
} from "@/lib/types/order";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const order = getOrderById(id);
  if (!order || order.userId !== user.id) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({ order });
}
type BuyerAction =
  | { action: "confirm_received" }
  | {
      action: "request_return";
      reason: string;
      termsAccepted: boolean;
      attachments: ReturnRequestAttachments;
    };

function pushNotification(
  existing: OrderBuyerNotification[] | undefined,
  notification: OrderBuyerNotification,
): OrderBuyerNotification[] {
  return [notification, ...(existing ?? [])];
}

export async function PATCH(
  request: Request,
  { params }: RouteParams,
) {  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const order = getOrderById(id);
  if (!order || order.userId !== user.id) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  }

  let body: BuyerAction;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  }

  if (body.action === "confirm_received") {
    if (!canConfirmReceived(order)) {
      return NextResponse.json(
        { error: "Pesanan tidak dapat dikonfirmasi saat ini" },
        { status: 400 },
      );
    }

    const updated = updateOrder(order.id, {
      receivedConfirmedAt: new Date().toISOString(),
      status: order.status === "shipped" ? "delivered" : order.status,
    });
    return NextResponse.json({ order: updated });
  }

  if (body.action === "request_return") {
    if (!body.termsAccepted) {
      return NextResponse.json(
        { error: "Anda harus menyetujui syarat dan ketentuan" },
        { status: 400 },
      );
    }
    if (!body.reason?.trim()) {
      return NextResponse.json(
        { error: "Alasan pengajuan wajib diisi" },
        { status: 400 },
      );
    }
    const attachmentError = validateReturnAttachments(body.attachments);
    if (attachmentError) {
      return NextResponse.json({ error: attachmentError }, { status: 400 });
    }
    if (!canRequestReturn(order)) {
      return NextResponse.json(
        {
          error: order.autoCompletedAt
            ? "Batas pengajuan pengembalian telah berakhir (pesanan selesai otomatis)"
            : "Pengajuan pengembalian tidak dapat dilakukan untuk pesanan ini",
        },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();
    const waMessage = buildReturnSubmittedMessage(order.orderNumber);
    const phone = user.phone;

    const buyerReturnRefund: BuyerReturnRefundRequest = {
      status: "pending",
      reason: body.reason.trim(),
      termsAccepted: true,
      attachments: body.attachments,
      requestedAt: now,
      submissionMessage: RETURN_SUBMISSION_MESSAGE,
    };

    const notification: OrderBuyerNotification = {
      id: `ntf-${Date.now()}`,
      type: "return_submitted",
      message: RETURN_SUBMISSION_MESSAGE,
      whatsappLink: buildWhatsAppLink(phone, waMessage),
      whatsappPhone: formatPhoneDisplay(phone),
      createdAt: now,
    };

    const updated = updateOrder(order.id, {
      buyerReturnRefund,
      buyerNotifications: pushNotification(order.buyerNotifications, notification),
    });
    return NextResponse.json({ order: updated, systemMessage: RETURN_SUBMISSION_MESSAGE });
  }

  return NextResponse.json({ error: "Aksi tidak dikenali" }, { status: 400 });
}
