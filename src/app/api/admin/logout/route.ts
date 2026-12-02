import { NextResponse } from "next/server";
import { getClearedSessionCookieConfig } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(getClearedSessionCookieConfig());
  return response;
}
