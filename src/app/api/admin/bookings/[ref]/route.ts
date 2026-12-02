import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getBookingWithEventsByRef, updateBookingDetails } from "@/lib/db";
import { adminBookingEditSchema, extractFieldErrors } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ ref: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const { ref } = await context.params;
    const booking = getBookingWithEventsByRef(ref);
    if (!booking) {
      return NextResponse.json({ error: "Booking reference not found." }, { status: 404 });
    }
    return NextResponse.json({ booking });
  } catch (err) {
    console.error("Admin get booking error:", err);
    return NextResponse.json({ error: "Failed to retrieve booking." }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ ref: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const { ref } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = adminBookingEditSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please correct the booking detail fields.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const result = updateBookingDetails(ref, parsed.data, session.username);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.code === "NOT_FOUND" ? 404 : 400 }
      );
    }

    return NextResponse.json({
      message: "Booking details updated.",
      booking: result.booking,
    });
  } catch (err) {
    console.error("Admin edit booking error:", err);
    return NextResponse.json(
      { error: "Failed to update booking details." },
      { status: 500 }
    );
  }
}
