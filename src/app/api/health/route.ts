import { NextResponse } from "next/server";
import { getBookingStats } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stats = getBookingStats();
    return NextResponse.json({ status: "ok", stats });
  } catch (err) {
    console.error("Health check error:", err);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
