import crypto from "node:crypto";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PrintReceiptButton } from "@/components/PrintReceiptButton";
import { StatusBadge } from "@/components/StatusBadge";
import { SHIPMENT_TYPE_LABELS } from "@/config/company";
import { getAdminSession } from "@/lib/auth";
import { getBookingWithEventsByRef } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking Confirmation Receipt",
};

function safeTokenMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface BookingReceiptPageProps {
  params: Promise<{ ref: string }>;
  searchParams: Promise<{ token?: string }>;
}

export default async function BookingReceiptPage({
  params,
  searchParams,
}: BookingReceiptPageProps) {
  const { ref } = await params;
  const { token = "" } = await searchParams;
  const booking = getBookingWithEventsByRef(ref);
  const adminSession = await getAdminSession();

  const authorized =
    Boolean(booking) &&
    (Boolean(adminSession) ||
      (token.length > 0 && booking !== null && safeTokenMatch(token, booking.receiptToken)));

  return (
    <>
      <div className="print:hidden">
        <Navbar />
      </div>
      <main id="main-content" className="flex-1 bg-[#F4F6F8] py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {!booking || !authorized ? (
            <div className="rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] p-8 text-center shadow-sm">
              <ShieldAlert className="mx-auto h-10 w-10 text-[#C87D28]" aria-hidden="true" />
              <h1 className="font-heading mt-3 text-2xl font-bold text-[#0F2942]">
                {booking ? "Private Receipt Access Required" : "Booking Reference Not Found"}
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#0F2942]/75">
                {booking
                  ? "Full customer address and contact details are protected. Use public shipment tracking with your reference number."
                  : "We could not locate a shipment booking with that reference number."}
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Link
                  href={`/track?ref=${encodeURIComponent(ref)}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#C87D28] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B36C1D]"
                >
                  <span>Go to Shipment Tracking</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <article className="rounded-xl border border-[#0F2942]/15 bg-[#FFFFFF] p-6 shadow-md sm:p-10">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0F2942]/12 pb-6">
                <div>
                  <Image
                    src="/brand/cartex-logo-horizontal.png"
                    alt="CARTEX – National Transport"
                    width={190}
                    height={50}
                    className="h-11 w-auto object-contain"
                  />
                  <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#0F2942]">
                    <CheckCircle2 className="h-5 w-5 text-[#C87D28]" aria-hidden="true" />
                    <span>Official Shipment Booking Confirmation</span>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                    Booking Reference
                  </p>
                  <p className="font-heading text-2xl font-extrabold text-[#0F2942]">
                    {booking.referenceNo}
                  </p>
                  <div className="mt-2">
                    <StatusBadge status={booking.currentStatus} />
                  </div>
                </div>
              </div>

              <dl className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="rounded-lg bg-[#F4F6F8] p-4">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                    Pickup Details
                  </dt>
                  <dd className="mt-1 text-base font-bold text-[#0F2942]">{booking.pickupCity}</dd>
                  <dd className="mt-1 text-sm text-[#0F2942]/80">{booking.pickupAddress}</dd>
                  <dd className="mt-1.5 text-xs font-medium text-[#0F2942]/80">
                    Contact: {booking.pickupContactName} ({booking.pickupContactPhone})
                  </dd>
                </div>

                <div className="rounded-lg bg-[#F4F6F8] p-4">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                    Delivery Details
                  </dt>
                  <dd className="mt-1 text-base font-bold text-[#0F2942]">{booking.deliveryCity}</dd>
                  <dd className="mt-1 text-sm text-[#0F2942]/80">{booking.deliveryAddress}</dd>
                  <dd className="mt-1.5 text-xs font-medium text-[#0F2942]/80">
                    Contact: {booking.deliveryContactName} ({booking.deliveryContactPhone})
                  </dd>
                </div>

                <div className="rounded-lg bg-[#F4F6F8] p-4">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                    Service & Cargo
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#0F2942]">
                    {SHIPMENT_TYPE_LABELS[booking.shipmentType]}
                  </dd>
                  <dd className="mt-1 text-sm text-[#0F2942]/80">
                    Scheduled Pickup: {booking.pickupDate}
                  </dd>
                  <dd className="mt-1 text-sm text-[#0F2942]/80">
                    {booking.cargoCategory} · {booking.weightKg} kg · {booking.packageCount} pkg(s)
                  </dd>
                  <dd className="mt-2 text-xs text-[#0F2942]/75">{booking.cargoDetails}</dd>
                  {booking.specialInstructions && (
                    <dd className="mt-1 text-xs text-[#0F2942]/75">
                      Instructions: {booking.specialInstructions}
                    </dd>
                  )}
                </div>

                <div className="rounded-lg bg-[#F4F6F8] p-4">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                    Customer Contact
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#0F2942]">{booking.customerName}</dd>
                  {booking.companyName && (
                    <dd className="mt-0.5 text-sm text-[#0F2942]/80">{booking.companyName}</dd>
                  )}
                  <dd className="mt-1 text-sm text-[#0F2942]/80">{booking.contactPhone}</dd>
                  <dd className="mt-0.5 text-sm text-[#0F2942]/80">{booking.contactEmail}</dd>
                  {booking.bookingNotes && (
                    <dd className="mt-2 text-xs text-[#0F2942]/75">
                      Notes: {booking.bookingNotes}
                    </dd>
                  )}
                </div>
              </dl>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#0F2942]/10 pt-6 print:hidden">
                <PrintReceiptButton />
                <Link
                  href={`/track?ref=${encodeURIComponent(booking.referenceNo)}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#C87D28] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B36C1D]"
                >
                  <span>Track Shipment Status</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          )}
        </div>
      </main>
      <div className="print:hidden">
        <Footer />
      </div>
    </>
  );
}
