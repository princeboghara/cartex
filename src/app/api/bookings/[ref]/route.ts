import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getBookingWithEventsByRef } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeTokenMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET(
  request: Request,
  context: { params: Promise<{ ref: string }> }
) {
  try {
    const { ref } = await context.params;
    const url = new URL(request.url);
    const token = url.searchParams.get("token") ?? "";
    const booking = getBookingWithEventsByRef(ref);

    if (!booking) {
      return NextResponse.json(
        { error: "No booking found with that reference number." },
        { status: 404 }
      );
    }

    const adminSession = await getAdminSession();
    const hasReceiptAccess =
      Boolean(adminSession) ||
      (token.length > 0 && safeTokenMatch(token, booking.receiptToken));

    if (!hasReceiptAccess) {
      return NextResponse.json(
        { error: "Unauthorized. Use the tracking page to view public shipment status." },
        { status: 403 }
      );
    }

    return NextResponse.json({ booking });
  } catch (err) {
    console.error("Get booking receipt error:", err);
    return NextResponse.json(
      { error: "Failed to retrieve booking details." },
      { status: 500 }
    );
  }
}
