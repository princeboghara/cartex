import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getAdminDashboardAnalytics, listBookingsPaginated } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const url = new URL(request.url);
    const status = url.searchParams.get("status") ?? "ALL";
    const shipmentType = url.searchParams.get("shipmentType") ?? "ALL";
    const search = url.searchParams.get("search") ?? "";
    const dateFrom = url.searchParams.get("dateFrom") ?? "";
    const dateTo = url.searchParams.get("dateTo") ?? "";
    const sortBy = url.searchParams.get("sortBy") ?? "created_at";
    const sortDir = url.searchParams.get("sortDir") ?? "desc";
    const page = Number(url.searchParams.get("page") ?? "1") || 1;
    const pageSize = Number(url.searchParams.get("pageSize") ?? "10") || 10;

    const analytics = getAdminDashboardAnalytics();
    const paginated = listBookingsPaginated({
      status,
      shipmentType,
      search,
      dateFrom,
      dateTo,
      sortBy,
      sortDir,
      page,
      pageSize,
    });

    return NextResponse.json({
      stats: analytics.stats,
      analytics,
      ...paginated,
    });
  } catch (err) {
    console.error("Admin list bookings error:", err);
    return NextResponse.json(
      { error: "Failed to load shipment bookings." },
      { status: 500 }
    );
  }
}
