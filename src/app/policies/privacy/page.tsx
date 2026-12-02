import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy and data handling policy for CARTEX – National Transport.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C87D28]">
            Corporate Governance
          </p>
          <h1 className="font-heading text-3xl font-extrabold text-[#0F2942]">
            Privacy Policy
          </h1>
          <p className="text-sm leading-relaxed text-[#0F2942]/80">
            CARTEX – National Transport collects shipment booking details, pickup and delivery
            addresses, cargo descriptions, and contact information strictly for scheduling,
            dispatching, and tracking commercial freight consignments.
          </p>
          <h2 className="font-heading text-xl font-bold text-[#0F2942]">
            Information Protection
          </h2>
          <p className="text-sm leading-relaxed text-[#0F2942]/80">
            Public shipment tracking pages mask private street addresses and full telephone details
            so consignment status milestones can be checked safely without exposing sensitive
            customer contact records.
          </p>
          <p className="rounded-lg bg-[#F4F6F8] p-4 text-xs text-[#0F2942]/75">
            Note: Customize legal jurisdiction, grievance officer details, and statutory notice
            fields prior to commercial launch.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
