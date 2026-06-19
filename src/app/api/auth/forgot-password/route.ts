import { NextResponse } from "next/server";
import { resetUserPassword } from "@/lib/auth/store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier, password, confirmPassword } = body;

    if (!identifier?.trim()) {
      return NextResponse.json({ error: "No. HP atau email wajib diisi" }, { status: 400 });
    }
    if (!password || password.length < 6) {
      return NextResponse.json({ error: "Password minimal 6 karakter" }, { status: 400 });
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ error: "Konfirmasi password tidak cocok" }, { status: 400 });
    }

    resetUserPassword(identifier.trim(), password);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal reset password" },
      { status: 400 },
    );
  }
}
