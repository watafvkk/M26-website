import { NextResponse } from "next/server";
import { registerUser } from "@/lib/auth/store";
import { setSessionCookie } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const password = body.password ?? "";
    const confirmPassword = body.confirmPassword ?? password;

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Konfirmasi password tidak cocok" },
        { status: 400 },
      );
    }

    const user = registerUser({
      name: body.name ?? "",
      phone: body.phone ?? "",
      email: body.email ?? "",
      password,
    });
    const response = NextResponse.json({ user }, { status: 201 });
    setSessionCookie(response, user.id);
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mendaftar" },
      { status: 400 },
    );
  }
}
