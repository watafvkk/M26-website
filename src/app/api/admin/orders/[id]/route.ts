import { NextRequest, NextResponse } from "next/server";
import { guardAdminSession } from "@/lib/admin-auth/guard";
import {
  generateMockShipmentMeta,
  getOrderById,
  updateOrder,
} from "@/lib/orders/store";
import type { OrderStatus } from "@/lib/types/order";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { error } = await guardAdminSession();
  if (error) return error;

  const { id } = await params;
  const order = getOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json(order);
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { error } = await guardAdminSession();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const order = getOrderById(id);

  if (!order) {
    return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });
  }

  const patch: Record<string, unknown> = {};
  const now = new Date().toISOString();

  if (body.status) {
    patch.status = body.status as OrderStatus;
    if (body.status === "paid") {
      patch.paymentStatus = "paid";
      patch.paidAt = now;
    }
    if (body.status === "shipped") {
      patch.shippedAt = now;
    }
  }

  if (body.trackingNumber !== undefined) {
    patch.trackingNumber = body.trackingNumber;
  }

  if (body.generateResi) {
    const mock = generateMockShipmentMeta(order);
    Object.assign(patch, mock);
    if (order.status === "paid" || order.status === "processing") {
      patch.status = "ready_to_ship";
    }
  }

  if (body.notes !== undefined) {
    patch.notes = body.notes;
  }

  const updated = updateOrder(order.id, patch);
  return NextResponse.json(updated);
}
