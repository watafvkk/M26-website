import { NextResponse } from "next/server";
import { guardAdminSession } from "@/lib/admin-auth/guard";
import { requireOwnerSession } from "@/lib/admin-auth/get-session";
import { getSiteBranding, saveSiteBranding } from "@/lib/settings/store";
import type { SiteBranding } from "@/lib/settings/types";
import { mergeSiteBranding } from "@/lib/settings/branding";

export async function GET() {
  const { error } = await guardAdminSession();
  if (error) return error;

  return NextResponse.json({ branding: getSiteBranding() });
}

export async function PUT(request: Request) {
  try {
    await requireOwnerSession();
    const body = (await request.json()) as Partial<SiteBranding>;
    const saved = saveSiteBranding(mergeSiteBranding(body));
    return NextResponse.json({ branding: saved });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Hanya owner yang dapat mengubah branding" }, { status: 403 });
    }
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Gagal menyimpan branding" }, { status: 400 });
  }
}
