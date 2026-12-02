import { NextResponse } from "next/server";
import { createContactInquiry } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contactCreateSchema, extractFieldErrors } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit("contact-inquiry", ip, 10, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many inquiry submissions. Please wait a few minutes." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = contactCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please correct the highlighted inquiry fields.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const inquiry = createContactInquiry(parsed.data);
    return NextResponse.json(
      {
        message: "Inquiry received by CARTEX corporate desk.",
        inquiry,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create contact inquiry error:", err);
    return NextResponse.json(
      { error: "Unable to submit your inquiry. Please try again." },
      { status: 500 }
    );
  }
}
