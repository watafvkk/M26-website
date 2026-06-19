import { NextResponse } from "next/server";
import { guardAdminSession } from "@/lib/admin-auth/guard";
import { getOrders } from "@/lib/orders/store";
import { getOrdersWithReturnRequests } from "@/lib/orders/returns";

export async function GET() {
  const { error } = await guardAdminSession();
  if (error) return error;

  const orders = getOrdersWithReturnRequests(getOrders());
  return NextResponse.json({ orders });
}
