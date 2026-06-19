import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/get-session";
import {
  changeUserPassword,
  updateUserProfile,
} from "@/lib/auth/store";

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();

    if (body.action === "change_password") {
      const updated = changeUserPassword(
        user.id,
        body.currentPassword ?? "",
        body.newPassword ?? "",
      );
      return NextResponse.json({ user: updated });
    }

    const updated = updateUserProfile(user.id, {
      name: body.name,
      phone: body.phone,
      email: body.email,
    });
    return NextResponse.json({ user: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui profil" },
      { status: 400 },
    );
  }
}
