import { NextResponse } from "next/server";
import { guardAdminSession } from "@/lib/admin-auth/guard";
import { getShopSettings, saveShopSettings } from "@/lib/settings/store";
import type { ShopSettings } from "@/lib/settings/types";

export async function GET() {
  const { error } = await guardAdminSession();
  if (error) return error;

  return NextResponse.json(getShopSettings());
}

export async function PUT(request: Request) {
  const { error } = await guardAdminSession();
  if (error) return error;

  try {
    const body = (await request.json()) as ShopSettings;
    if (!body.paymentMethods?.length || !body.couriers?.length) {
      return NextResponse.json({ error: "Data pengaturan tidak valid" }, { status: 400 });
    }
    const saved = saveShopSettings(body);
    return NextResponse.json(saved);
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan pengaturan" }, { status: 400 });
  }
}
