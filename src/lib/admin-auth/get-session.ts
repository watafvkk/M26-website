import "server-only";

import { cookies } from "next/headers";
import { getStaffById } from "./store";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "./session";
import type { PublicStaff } from "@/lib/types/staff";
import { toPublicStaff } from "@/lib/types/staff";

export async function getSessionStaff(): Promise<PublicStaff | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const session = verifyAdminSessionToken(token);
  if (!session) return null;

  const staff = getStaffById(session.staffId);
  if (!staff || !staff.active) return null;
  return toPublicStaff(staff);
}

export async function requireAdminSession(): Promise<PublicStaff> {
  const staff = await getSessionStaff();
  if (!staff) {
    throw new Error("UNAUTHORIZED");
  }
  return staff;
}

export async function requireOwnerSession(): Promise<PublicStaff> {
  const staff = await requireAdminSession();
  if (staff.role !== "owner") {
    throw new Error("FORBIDDEN");
  }
  return staff;
}
