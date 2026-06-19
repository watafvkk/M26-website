import { NextResponse } from "next/server";
import { guardAdminSession } from "@/lib/admin-auth/guard";
import { getOrderMetrics, getOrders } from "@/lib/orders/store";

export async function GET() {
  const { error } = await guardAdminSession();
  if (error) return error;

  const orders = getOrders();
  return NextResponse.json(getOrderMetrics(orders));
}
