import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateBookingStatus } from "@/lib/db";
import { adminStatusUpdateSchema, extractFieldErrors } from "@/lib/validation";

export const runtime = "nodejs";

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
    const parsed = adminStatusUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please correct the status update fields.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const outcome = updateBookingStatus(ref, {
      ...parsed.data,
      updatedBy: session.username,
    });

    if (!outcome.ok) {
      return NextResponse.json(
        { error: outcome.error },
        { status: outcome.code === "NOT_FOUND" ? 404 : 400 }
      );
    }

    return NextResponse.json({
      message: "Shipment status updated.",
      booking: outcome.booking,
    });
  } catch (err) {
    console.error("Admin update booking status error:", err);
    return NextResponse.json(
      { error: "Failed to update shipment status." },
      { status: 500 }
    );
  }
}
