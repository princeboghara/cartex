import Image from "next/image";
import Link from "next/link";
import { COMPANY_CONFIG, SERVICES } from "@/config/company";

export function Footer() {
  return (
    <footer className="bg-[#0F2942] text-white pb-20 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              href="/"
              className="inline-flex rounded-lg bg-[#FFFFFF] px-4 py-2.5 shadow-sm"
              aria-label="CARTEX National Transport Home"
            >
              <Image
                src="/brand/cartex-logo-horizontal.png"
                alt="CARTEX – National Transport"
                width={185}
                height={48}
                loading="lazy"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-white/80">
              {COMPANY_CONFIG.footerSummary}
            </p>
            <div className="space-y-1.5 text-xs text-white/65">
              <p>Office: {COMPANY_CONFIG.contact.headOfficeDisplay}</p>
              <p>Registration: {COMPANY_CONFIG.contact.gstPlaceholder}</p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/" className="transition-colors hover:text-[#C87D28]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-[#C87D28]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/#network" className="transition-colors hover:text-[#C87D28]">
                  Nationwide Network
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-[#C87D28]">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Our Services */}
          <div className="lg:col-span-3">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              Our Services
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              {SERVICES.map((svc) => (
                <li key={svc.slug}>
                  <Link
                    href={`/services/${svc.slug}`}
                    className="transition-colors hover:text-[#C87D28]"
                  >
                    {svc.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Shipments, Policies & Contact */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
                Shipments & Policies
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                <li>
                  <Link href="/book" className="transition-colors hover:text-[#C87D28]">
                    Book a Shipment
                  </Link>
                </li>
                <li>
                  <Link href="/track" className="transition-colors hover:text-[#C87D28]">
                    Track Shipment
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="transition-colors hover:text-[#C87D28]">
                    Operations Portal
                  </Link>
                </li>
                <li>
                  <Link
                    href="/policies/privacy"
                    className="transition-colors hover:text-[#C87D28]"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/policies/terms"
                    className="transition-colors hover:text-[#C87D28]"
                  >
                    Terms of Carriage
                  </Link>
                </li>
              </ul>
            </div>

            <div className="border-t border-white/10 pt-4 text-xs text-white/70 space-y-1">
              <p className="font-medium text-white/90">Dispatch Support</p>
              <p>{COMPANY_CONFIG.contact.phoneDisplay}</p>
              <p>{COMPANY_CONFIG.contact.emailDisplay}</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/12 pt-8 text-xs text-white/65 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CARTEX – National Transport. All rights reserved.</p>
          <p>Corporate National Freight & Logistics</p>
        </div>
      </div>
    </footer>
  );
}
