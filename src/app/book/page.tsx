import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BookingPanel } from "@/components/BookingPanel";
import { SERVICES, type ShipmentTypeCode } from "@/config/company";

export const metadata: Metadata = {
  title: "Book a Shipment",
  description:
    "Schedule Full Truck Load (FTL), Part Truck Load (PTL), Express Transportation, or Nationwide Cargo consignments with CARTEX – National Transport.",
};

interface BookPageProps {
  searchParams: Promise<{ service?: string; from?: string; to?: string }>;
}

export default async function BookPage({ searchParams }: BookPageProps) {
  const params = await searchParams;
  const matchedService = SERVICES.find(
    (s) =>
      s.code.toLowerCase() === (params.service ?? "").toLowerCase() ||
      s.slug.toLowerCase() === (params.service ?? "").toLowerCase()
  );
  const initialShipmentType: ShipmentTypeCode | undefined = matchedService?.code;

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#F4F6F8]">
        {/* Hero Header matching Shipment Booking Mockup */}
        <section className="relative overflow-hidden bg-[#0F2942] py-14 text-white sm:py-20">
          <div className="absolute inset-0">
            <Image
              src="/images/hero-truck.jpg"
              alt="CARTEX commercial freight semi-truck traveling along an open expressway"
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
              className="object-cover object-right opacity-80"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0F2942] via-[#0F2942]/92 to-[#0F2942]/30"
            />
          </div>

          <div className="relative z-10 mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C87D28]">
              Fast · Reliable · Nationwide
            </p>
            <h1 className="font-heading mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Book Your Shipment with{" "}
              <span className="text-[#C87D28]">CARTEX</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              Submit verified pickup, delivery, and cargo details below. An official CARTEX
              tracking reference is generated immediately upon confirmation.
            </p>
          </div>
        </section>

        <BookingPanel
          variant="standalone"
          initialShipmentType={initialShipmentType}
          initialFrom={params.from}
          initialTo={params.to}
        />

        {/* Supporting Promotional Band + Service Links */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-10">
          <div className="relative overflow-hidden rounded-xl bg-[#0F2942] text-white shadow-md">
            <div className="absolute inset-0">
              <Image
                src="/images/cta-truck.jpg"
                alt="CARTEX long-haul transport trucks at twilight"
                fill
                loading="lazy"
                sizes="100vw"
                className="object-cover object-right opacity-70"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#0F2942] via-[#0F2942]/92 to-[#0F2942]/30"
              />
            </div>

            <div className="relative z-10 max-w-xl p-8 sm:p-10">
              <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">
                Move Smarter. Transport{" "}
                <span className="text-[#C87D28]">Better.</span>
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                With CARTEX, experience structured scheduling, dependable cargo handling, and clear
                milestone tracking across India.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#C87D28] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B36C1D]"
                >
                  <span>Learn More</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/track"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <span>Track Existing Booking</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SERVICES.map((svc) => (
              <Link
                key={svc.slug}
                href={`/services/${svc.slug}`}
                className="group rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-4 shadow-sm transition-all hover:border-[#C87D28]/50 hover:shadow-md"
              >
                <h3 className="font-heading text-sm font-bold text-[#0F2942] group-hover:text-[#C87D28]">
                  {svc.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#0F2942]/70">{svc.tagline}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
