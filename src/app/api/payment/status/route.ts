import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/get-session";
import { getOrderById } from "@/lib/orders/store";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orderId = new URL(request.url).searchParams.get("order_id");
  if (!orderId) {
    return NextResponse.json({ error: "order_id wajib diisi" }, { status: 400 });
  }

  const order = getOrderById(orderId);
  if (!order || order.userId !== user.id) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    total: order.total,
  });
}
