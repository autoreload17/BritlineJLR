export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/adminAuth";

export async function GET() {
  const cookieStore = await cookies();
  const isAuth = await verifyAdminSessionToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value);
  return NextResponse.json({ authenticated: isAuth });
}












