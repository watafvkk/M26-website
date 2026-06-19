import { NextResponse } from "next/server";
import { authenticateUser } from "@/lib/auth/store";
import { setSessionCookie } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const identifier = (body.identifier ?? body.phone ?? body.email ?? "").trim();
    const password = body.password ?? "";

    if (!identifier) {
      return NextResponse.json(
        { error: "Masukkan nomor HP atau email" },
        { status: 400 },
      );
    }

    const user = authenticateUser(identifier, password);
    if (!user) {
      return NextResponse.json(
        { error: "Nomor HP, email, atau password salah" },
        { status: 401 },
      );
    }
    const response = NextResponse.json({ user });
    setSessionCookie(response, user.id);
    return response;
  } catch {
    return NextResponse.json({ error: "Gagal login" }, { status: 400 });
  }
}
