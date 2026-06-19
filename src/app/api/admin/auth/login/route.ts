import { NextResponse } from "next/server";
import { authenticateStaff } from "@/lib/admin-auth/store";
import { setAdminSessionCookie } from "@/lib/admin-auth/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = (body.email ?? "").trim();
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi" },
        { status: 400 },
      );
    }

    const staff = authenticateStaff(email, password);
    if (!staff) {
      return NextResponse.json(
        { error: "Email atau password salah" },
        { status: 401 },
      );
    }

    const response = NextResponse.json({ staff });
    setAdminSessionCookie(response, staff.id);
    return response;
  } catch {
    return NextResponse.json({ error: "Gagal login" }, { status: 400 });
  }
}
