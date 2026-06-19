import "server-only";

import { NextResponse } from "next/server";
import { requireAdminSession, requireOwnerSession } from "@/lib/admin-auth/get-session";

export async function guardAdminSession() {
  try {
    const staff = await requireAdminSession();
    return { staff, error: null as NextResponse | null };
  } catch {
    return {
      staff: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
}

export async function guardOwnerSession() {
  try {
    const staff = await requireOwnerSession();
    return { staff, error: null as NextResponse | null };
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return {
        staff: null,
        error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
      };
    }
    return {
      staff: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
}
