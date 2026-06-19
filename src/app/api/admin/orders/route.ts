import { NextRequest, NextResponse } from "next/server";
import { guardAdminSession } from "@/lib/admin-auth/guard";
import { getOrders } from "@/lib/orders/store";
import type { OrderStatus } from "@/lib/types/order";

export async function GET(request: NextRequest) {
  const { error } = await guardAdminSession();
  if (error) return error;

  const { searchParams } = request.nextUrl;
  const status = searchParams.get("status") as OrderStatus | "all" | null;
  const q = searchParams.get("q")?.toLowerCase().trim();

  let orders = getOrders();

  if (status && status !== "all") {
    orders = orders.filter((o) => o.status === status);
  }

  if (q) {
    orders = orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.phone.includes(q) ||
        o.resiNumber?.toLowerCase().includes(q),
    );
  }

  return NextResponse.json(orders);
}
