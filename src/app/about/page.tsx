import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, Clock } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { COMPANY_CONFIG } from "@/config/company";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about CARTEX – National Transport, our corporate commitment to reliable freight delivery, and nationwide transportation standards.",
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FFFFFF]">
        <section className="bg-[#0F2942] py-14 text-white sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C87D28]">
              Corporate Overview
            </p>
            <h1 className="font-heading mt-2 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              {COMPANY_CONFIG.about.heading}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              {COMPANY_CONFIG.about.lead}
            </p>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-[#0F2942]/10 shadow-md">
                <Image
                  src="/images/about-truck.jpg"
                  alt="CARTEX commercial freight truck operating across a national highway bridge"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="space-y-6 lg:col-span-6">
              <h2 className="font-heading text-2xl font-bold text-[#0F2942] sm:text-3xl">
                Built on Operational Accountability
              </h2>
              <p className="text-base leading-relaxed text-[#0F2942]/80">
                Commercial enterprises rely on predictable transportation to keep manufacturing
                lines, warehouses, and regional distributors operating without interruption. CARTEX
                structures every shipment around verified booking documentation, consistent cargo
                handling, and transparent milestone updates.
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#F4F6F8] p-5">
                  <h3 className="font-heading text-base font-bold text-[#0F2942]">
                    {COMPANY_CONFIG.about.missionTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#0F2942]/75">
                    {COMPANY_CONFIG.about.missionText}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F4F6F8] p-5">
                  <h3 className="font-heading text-base font-bold text-[#0F2942]">
                    {COMPANY_CONFIG.about.commitmentTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#0F2942]/75">
                    {COMPANY_CONFIG.about.commitmentText}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Corporate Placeholders & Operating Standards */}
        <section className="border-y border-[#0F2942]/10 bg-[#F4F6F8] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="font-heading text-2xl font-bold text-[#0F2942]">
                  Corporate Details & Editable Profile
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#0F2942]/75">
                  {COMPANY_CONFIG.about.editableProfileNote}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/book"
                    className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#C87D28] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B36C1D]"
                  >
                    <span>Book a Shipment</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-[#0F2942]/20 bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#0F2942] hover:bg-[#0F2942] hover:text-white"
                  >
                    <span>Contact Dispatch Desk</span>
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                {COMPANY_CONFIG.about.placeholders.map((entry) => (
                  <div
                    key={entry.label}
                    className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-5"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#C87D28]">
                      {entry.label}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-[#0F2942]">{entry.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  icon: ShieldCheck,
                  title: "Disciplined Cargo Care",
                  text: "Standardized loading verification and secure transit practices across every consignment.",
                },
                {
                  icon: Clock,
                  title: "Milestone Transparency",
                  text: "Clear, operations-verified booking statuses from initial dispatch receipt to delivery sign-off.",
                },
                {
                  icon: Truck,
                  title: "Scalable Capacity",
                  text: "Dedicated full truck loads, consolidated PTL options, and priority express road transport.",
                },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-6"
                  >
                    <Icon className="h-6 w-6 text-[#C87D28]" aria-hidden="true" />
                    <h3 className="font-heading mt-3 text-lg font-bold text-[#0F2942]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#0F2942]/75">
                      {pillar.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
