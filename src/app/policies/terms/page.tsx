import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Terms of Carriage",
  description: "Standard freight booking and carriage guidelines for CARTEX – National Transport.",
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C87D28]">
            Corporate Governance
          </p>
          <h1 className="font-heading text-3xl font-extrabold text-[#0F2942]">
            Terms of Carriage
          </h1>
          <p className="text-sm leading-relaxed text-[#0F2942]/80">
            All shipment bookings submitted through the CARTEX portal receive a unique booking
            reference number and enter operational review for vehicle assignment and dispatch
            scheduling.
          </p>
          <h2 className="font-heading text-xl font-bold text-[#0F2942]">
            Cargo Declaration & Readiness
          </h2>
          <p className="text-sm leading-relaxed text-[#0F2942]/80">
            Shippers are responsible for accurate weight declarations, secure commercial packaging,
            and compliance with applicable road transport documentation requirements.
          </p>
          <p className="rounded-lg bg-[#F4F6F8] p-4 text-xs text-[#0F2942]/75">
            Note: Replace this summary with your finalized legal carriage terms and liability
            clauses before production deployment.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
