import { NextResponse } from "next/server";
import { SHIPMENT_TYPE_LABELS, STATUS_LABELS } from "@/config/company";
import { getBookingWithEventsByRef } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { maskPhoneForPublicTracking } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ ref: string }> }
) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit("public-tracking", ip, 45, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many tracking requests. Please wait a minute before trying again." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const { ref } = await context.params;
    const trimmed = ref.trim().toUpperCase();

    if (!/^CTX-[A-Z0-9-]{4,30}$/.test(trimmed)) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid CARTEX booking reference number (for example, CTX-261201-7K4M9).",
        },
        { status: 400 }
      );
    }

    const booking = getBookingWithEventsByRef(trimmed);
    if (!booking) {
      return NextResponse.json(
        {
          error: `No shipment found for reference "${trimmed}". Please verify the reference number and try again.`,
        },
        { status: 404 }
      );
    }

    const customerDisplay = booking.companyName
      ? booking.companyName
      : booking.customerName.split(/\s+/)[0] || "Customer";

    return NextResponse.json(
      {
        shipment: {
          referenceNo: booking.referenceNo,
          pickupCity: booking.pickupCity,
          deliveryCity: booking.deliveryCity,
          shipmentType: booking.shipmentType,
          shipmentTypeLabel: SHIPMENT_TYPE_LABELS[booking.shipmentType],
          pickupDate: booking.pickupDate,
          cargoCategory: booking.cargoCategory,
          weightKg: booking.weightKg,
          packageCount: booking.packageCount,
          customerDisplay,
          contactPhoneMasked: maskPhoneForPublicTracking(booking.contactPhone),
          currentStatus: booking.currentStatus,
          currentStatusLabel: STATUS_LABELS[booking.currentStatus],
          createdAt: booking.createdAt,
          updatedAt: booking.updatedAt,
          events: booking.events.map((evt) => ({
            id: evt.id,
            status: evt.status,
            statusLabel: STATUS_LABELS[evt.status],
            location: evt.location,
            notes: evt.notes,
            updatedBy: evt.updatedBy.includes("@")
              ? "CARTEX Operations"
              : evt.updatedBy,
            createdAt: evt.createdAt,
          })),
        },
      },
      { headers: { "X-RateLimit-Remaining": String(rate.remaining) } }
    );
  } catch (err) {
    console.error("Tracking lookup error:", err);
    return NextResponse.json(
      { error: "Unable to retrieve shipment tracking right now." },
      { status: 500 }
    );
  }
}
