import { createHmac, timingSafeEqual } from "crypto";
import type { NextResponse } from "next/server";
import type { AdminSessionPayload } from "@/lib/types/staff";
import { ADMIN_COOKIE_NAME, ADMIN_SESSION_MAX_AGE_SEC } from "./constants";

export { ADMIN_COOKIE_NAME } from "./constants";
const MAX_AGE_SEC = ADMIN_SESSION_MAX_AGE_SEC;

function getSecret() {
  return process.env.AUTH_SECRET ?? "m26-dev-secret-change-in-production";
}

function sign(payload: string) {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function createAdminSessionToken(staffId: string): string {
  const payload: AdminSessionPayload = {
    staffId,
    exp: Math.floor(Date.now() / 1000) + MAX_AGE_SEC,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifyAdminSessionToken(
  token: string | undefined,
): AdminSessionPayload | null {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = sign(body);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf-8"),
    ) as AdminSessionPayload;
    if (!payload.staffId || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function setAdminSessionCookie(response: NextResponse, staffId: string) {
  response.cookies.set(ADMIN_COOKIE_NAME, createAdminSessionToken(staffId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SEC,
  });
}

export function clearAdminSessionCookie(response: NextResponse) {
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
