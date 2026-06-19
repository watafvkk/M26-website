import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/get-session";
import { getOrdersByUserId } from "@/lib/orders/store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = getOrdersByUserId(user.id);
  return NextResponse.json({ orders });
}
