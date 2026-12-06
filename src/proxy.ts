import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/adminAuth";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");
  const isLoginRoute = request.nextUrl.pathname === "/admin/login";
  const isAdminApiRoute = pathname.startsWith("/api/admin");
  const isPublicAuthApiRoute = [
    "/api/admin/login",
    "/api/admin/check-auth",
    "/api/admin/logout",
  ].includes(pathname);
  const isAuth = await verifyAdminSessionToken(request.cookies.get(ADMIN_COOKIE_NAME)?.value);

  if (isAdminApiRoute && !isPublicAuthApiRoute && !isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Redirect to login if accessing admin without auth (except login page)
  if (isAdminRoute && !isLoginRoute && !isAuth) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  // Redirect to admin if already logged in and trying to access login
  if (isLoginRoute && isAuth) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};

