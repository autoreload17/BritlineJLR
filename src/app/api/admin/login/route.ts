export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  isAdminAuthConfigured,
  verifyAdminPassword,
} from "@/lib/adminAuth";

export async function POST(request: Request) {
  try {
    const { password } = await request.json();
    
    if (!isAdminAuthConfigured()) {
      return NextResponse.json(
        { success: false, error: "Admin access is not configured" },
        { status: 503 },
      );
    }

    if (await verifyAdminPassword(password)) {
      const token = await createAdminSessionToken();
      if (!token) {
        return NextResponse.json({ success: false, error: "Login unavailable" }, { status: 503 });
      }

      const response = NextResponse.json({ success: true });
      response.cookies.set(ADMIN_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: ADMIN_SESSION_TTL_SECONDS,
      });
      return response;
    }
    
    return NextResponse.json({ success: false, error: "Invalid password" }, { status: 401 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}












