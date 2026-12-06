import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/adminAuth";

const publicCatalogPaths = new Set([
  "/api/admin/vehicles",
  "/api/admin/services",
  "/api/admin/works",
  "/api/admin/car-projects",
]);

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isLoginRoute = pathname === "/admin/login";
  const isAdminApiRoute = pathname === "/api/admin" || pathname.startsWith("/api/admin/");
  const isPublicApiRoute = [
    "/api/admin/login",
    "/api/admin/check-auth",
    "/api/admin/logout",
  ].includes(pathname)
    || ((request.method === "GET" || request.method === "HEAD") && publicCatalogPaths.has(pathname))
    || (request.method === "POST" && pathname === "/api/admin/orders");

  if (isPublicApiRoute) return NextResponse.next();

  const isAuth = await verifyAdminSessionToken(request.cookies.get(ADMIN_COOKIE_NAME)?.value);

  if (isAdminApiRoute && !isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Redirect to login if accessing admin without auth (except login page)
  if (!isAdminApiRoute && !isLoginRoute && !isAuth) {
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

