import { NextResponse } from "next/server";
import { requireAdminSession, requireOwnerSession } from "@/lib/admin-auth/get-session";
import { createStaff, listAllStaff } from "@/lib/admin-auth/store";
import { toPublicStaff } from "@/lib/types/staff";

export async function GET() {
  try {
    await requireOwnerSession();
    const staff = listAllStaff().map((s) => ({
      ...toPublicStaff(s),
      active: s.active,
      createdAt: s.createdAt,
    }));
    return NextResponse.json({ staff });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    await requireOwnerSession();
    const body = await request.json();
    const created = createStaff({
      name: body.name ?? "",
      email: body.email ?? "",
      password: body.password ?? "",
      role: body.role === "owner" ? "owner" : "staff",
    });
    return NextResponse.json({ staff: created }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Hanya owner yang dapat menambah pegawai" }, { status: 403 });
    }
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menambah pegawai" },
      { status: 400 },
    );
  }
}
