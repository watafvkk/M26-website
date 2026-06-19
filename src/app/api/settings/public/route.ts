import { NextResponse } from "next/server";
import { getPublicShopSettings } from "@/lib/settings/store";

export async function GET() {
  return NextResponse.json(getPublicShopSettings());
}
