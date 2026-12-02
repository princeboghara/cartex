import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { listContactInquiries, updateContactInquiryStatus } from "@/lib/db";
import { adminInquiryUpdateSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const inquiries = listContactInquiries();
    return NextResponse.json({ inquiries });
  } catch (err) {
    console.error("Admin list inquiries error:", err);
    return NextResponse.json({ error: "Failed to load inquiries." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => null)) as
      | { referenceNo?: string; status?: string }
      | null;

    if (!body?.referenceNo) {
      return NextResponse.json(
        { error: "Inquiry reference number is required." },
        { status: 400 }
      );
    }

    const parsed = adminInquiryUpdateSchema.safeParse({ status: body.status });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid inquiry status." }, { status: 400 });
    }

    const updated = updateContactInquiryStatus(body.referenceNo, parsed.data.status);
    if (!updated) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    }

    return NextResponse.json({ inquiry: updated });
  } catch (err) {
    console.error("Admin update inquiry error:", err);
    return NextResponse.json({ error: "Failed to update inquiry." }, { status: 500 });
  }
}
