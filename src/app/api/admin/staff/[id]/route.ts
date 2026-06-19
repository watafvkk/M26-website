import { NextResponse } from "next/server";
import { getSessionStaff, requireOwnerSession } from "@/lib/admin-auth/get-session";
import { getStaffById, updateStaff } from "@/lib/admin-auth/store";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const owner = await requireOwnerSession();
    const { id } = await params;
    const target = getStaffById(id);
    if (!target) {
      return NextResponse.json({ error: "Pegawai tidak ditemukan" }, { status: 404 });
    }

    const body = await request.json();

    if (body.active === false && target.id === owner.id) {
      return NextResponse.json(
        { error: "Tidak dapat menonaktifkan akun sendiri" },
        { status: 400 },
      );
    }

    const updated = updateStaff(id, {
      name: body.name,
      email: body.email,
      role: body.role,
      active: body.active,
      password: body.password,
    });

    if (!updated) {
      return NextResponse.json({ error: "Pegawai tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ staff: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Hanya owner yang dapat mengubah pegawai" }, { status: 403 });
    }
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui pegawai" },
      { status: 400 },
    );
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await getSessionStaff();
    const { id } = await params;
    const staff = getStaffById(id);
    if (!staff) {
      return NextResponse.json({ error: "Pegawai tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({
      staff: {
        id: staff.id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        active: staff.active,
        createdAt: staff.createdAt,
      },
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
