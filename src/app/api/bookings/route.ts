import { NextResponse } from "next/server";
import { createBooking } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { bookingCreateSchema, extractFieldErrors } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit("create-booking", ip, 15, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many booking submissions. Please wait a moment before trying again." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = bookingCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please correct the highlighted booking fields.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const { booking, deduplicated } = createBooking(parsed.data);

    return NextResponse.json(
      {
        message: deduplicated
          ? "Booking already confirmed."
          : "Shipment booking confirmed.",
        deduplicated,
        booking,
      },
      { status: deduplicated ? 200 : 201 }
    );
  } catch (err) {
    console.error("Create booking error:", err);
    return NextResponse.json(
      { error: "Unable to create shipment booking. Please try again." },
      { status: 500 }
    );
  }
}
