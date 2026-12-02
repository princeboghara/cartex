import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getAdminDashboardAnalytics, listCustomersSummary } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const analytics = getAdminDashboardAnalytics();
    const customers = listCustomersSummary();
    return NextResponse.json({ analytics, customers });
  } catch (err) {
    console.error("Admin reports error:", err);
    return NextResponse.json({ error: "Failed to generate reports." }, { status: 500 });
  }
}
