import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/lib/admin-auth/constants";
import { verifyAdminSessionTokenEdge } from "@/lib/admin-auth/verify-edge";

function getSecret() {
  return process.env.AUTH_SECRET ?? "m26-dev-secret-change-in-production";
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const secret = getSecret();
  const session = await verifyAdminSessionTokenEdge(token, secret);

  const isAdminLogin = pathname === "/admin/login";
  const isAdminAuthApi = pathname.startsWith("/api/admin/auth/");
  const isAdminPage = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api/admin");

  if (isAdminLogin) {
    if (session) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  if (isAdminAuthApi) {
    return NextResponse.next();
  }

  if (isAdminPage || isAdminApi) {
    if (!session) {
      if (isAdminApi) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
