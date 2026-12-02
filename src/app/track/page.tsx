import type { Metadata } from "next";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { TrackingView, type PublicTrackingShipment } from "@/components/TrackingView";
import { SHIPMENT_TYPE_LABELS, STATUS_LABELS } from "@/config/company";
import { getBookingWithEventsByRef } from "@/lib/db";
import { maskPhoneForPublicTracking } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track Shipment",
  description:
    "Track your CARTEX – National Transport consignment status from booking confirmation through dispatch and final delivery.",
};

interface TrackPageProps {
  searchParams: Promise<{ ref?: string }>;
}

export default async function TrackPage({ searchParams }: TrackPageProps) {
  const params = await searchParams;
  const rawRef = typeof params.ref === "string" ? params.ref.trim().toUpperCase() : "";

  let initialShipment: PublicTrackingShipment | null = null;
  let initialError = "";

  if (rawRef) {
    if (!/^CTX-[A-Z0-9-]{4,30}$/.test(rawRef)) {
      initialError =
        "Please enter a valid CARTEX booking reference number (for example, CTX-261201-7K4M9).";
    } else {
      const booking = getBookingWithEventsByRef(rawRef);
      if (!booking) {
        initialError = `No shipment found for reference "${rawRef}". Please verify the reference number and try again.`;
      } else {
        const customerDisplay = booking.companyName
          ? booking.companyName
          : booking.customerName.split(/\s+/)[0] || "Customer";
        initialShipment = {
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
        };
      }
    }
  }

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#F4F6F8]">
        {/* Hero Header matching Shipment Tracking Mockup */}
        <section className="relative overflow-hidden bg-[#0F2942] py-14 text-white sm:py-20">
          <div className="absolute inset-0">
            <Image
              src="/images/hero-truck.jpg"
              alt="CARTEX commercial freight semi-truck traveling on highway at twilight"
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
              className="object-cover object-right opacity-75"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0F2942] via-[#0F2942]/92 to-[#0F2942]/35"
            />
          </div>

          <div className="relative z-10 mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C87D28]">
              Shipment Visibility
            </p>
            <h1 className="font-heading mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Track Your <span className="text-[#C87D28]">Shipment</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              Get verified milestone updates on your consignment with CARTEX. Enter your booking ID
              to inspect current transit stage and checkpoint logs.
            </p>
          </div>
        </section>

        <TrackingView
          initialRef={rawRef}
          initialShipment={initialShipment}
          initialError={initialError}
        />
      </main>
      <Footer />
    </>
  );
}
