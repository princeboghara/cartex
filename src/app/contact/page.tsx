import type { Metadata } from "next";
import { Building2, Clock, Mail, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ContactForm } from "@/components/ContactForm";
import { COMPANY_CONFIG } from "@/config/company";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach CARTEX – National Transport for freight bookings, business logistics inquiries, and shipment support.",
};

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#F4F6F8]">
        <section className="bg-[#0F2942] py-12 text-white sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C87D28]">
              Customer & Corporate Desk
            </p>
            <h1 className="font-heading mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Contact CARTEX – National Transport
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
              Connect with our logistics coordinators for dedicated truck bookings, corporate
              freight contracts, or active shipment assistance.
            </p>
          </div>
        </section>

        <section className="py-12 lg:py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            {/* Contact Channels (Editable Placeholders) */}
            <aside className="space-y-4 lg:col-span-5">
              <div className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-6 shadow-sm space-y-5">
                <h2 className="font-heading text-xl font-bold text-[#0F2942]">
                  Corporate Contact Details
                </h2>
                <p className="text-xs text-[#0F2942]/70">
                  Contact placeholders below are configurable inside{" "}
                  <code className="rounded bg-[#F4F6F8] px-1.5 py-0.5 text-[11px] font-semibold">
                    src/config/company.ts
                  </code>
                  .
                </p>

                <div className="space-y-4 pt-1">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4F6F8] text-[#0F2942]">
                      <Phone className="h-5 w-5 text-[#C87D28]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/65">
                        Dispatch Desk Phone
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#0F2942]">
                        {COMPANY_CONFIG.contact.phoneDisplay}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4F6F8] text-[#0F2942]">
                      <Mail className="h-5 w-5 text-[#C87D28]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/65">
                        Corporate Email
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#0F2942]">
                        {COMPANY_CONFIG.contact.emailDisplay}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4F6F8] text-[#0F2942]">
                      <Building2 className="h-5 w-5 text-[#C87D28]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/65">
                        Head Office
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#0F2942]">
                        {COMPANY_CONFIG.contact.headOfficeDisplay}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4F6F8] text-[#0F2942]">
                      <Clock className="h-5 w-5 text-[#C87D28]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/65">
                        Operations Hours
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#0F2942]">
                        {COMPANY_CONFIG.contact.operationsHours}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
