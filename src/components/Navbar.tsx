"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Menu,
  X,
  Home,
  PackageSearch,
  Truck,
  PhoneCall,
} from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#services", label: "Services", matchPrefix: "/services" },
  { href: "/about", label: "About Us" },
  { href: "/track", label: "Track Shipment", matchPrefix: "/track" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const shellRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLUListElement | null>(null);
  const [isStuck, setIsStuck] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Polyfill native Popover API only if missing in older browsers
  useEffect(() => {
    if (typeof window !== "undefined" && !Object.hasOwn(HTMLElement.prototype, "popover")) {
      import("@oddbird/popover-polyfill").catch(() => {});
    }
  }, []);

  // State-aware sticky header fallback for browsers without scroll-state queries
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStuck(!entry.isIntersecting);
      },
      { threshold: [0] }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Sync aria-expanded with native popover toggle event
  useEffect(() => {
    const pop = popoverRef.current;
    if (!pop) return;
    const onToggle = (e: Event) => {
      const ev = e as ToggleEvent;
      setMenuOpen(ev.newState === "open");
    };
    pop.addEventListener("toggle", onToggle);
    return () => pop.removeEventListener("toggle", onToggle);
  }, []);

  const closeMobileMenu = () => {
    const pop = popoverRef.current as (HTMLUListElement & { hidePopover?: () => void }) | null;
    if (pop && typeof pop.hidePopover === "function") {
      try {
        pop.hidePopover();
      } catch {
        setMenuOpen(false);
      }
    }
  };

  const isLinkActive = (href: string, matchPrefix?: string) => {
    if (href === "/") return pathname === "/";
    if (matchPrefix && pathname.startsWith(matchPrefix)) return true;
    return pathname === href;
  };

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />
      <div
        ref={shellRef}
        className={`site-header-shell ${isStuck ? "is-stuck" : ""}`}
      >
        <header className="site-header-bar">
          <div className="site-header-inner mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="flex shrink-0 items-center rounded-md focus-visible:outline-offset-4"
              aria-label="CARTEX National Transport Home"
            >
              <Image
                src="/brand/cartex-logo-horizontal.png"
                alt="CARTEX – National Transport"
                width={200}
                height={52}
                priority
                className="h-10 w-auto object-contain mix-blend-multiply sm:h-11 lg:h-12"
              />
            </Link>

            <nav aria-label="Primary" className="flex items-center gap-4 lg:gap-8">
              {/* Desktop horizontal navigation */}
              <ul className="hidden items-center gap-6 lg:flex xl:gap-8">
                {NAV_LINKS.map((item) => {
                  const active = isLinkActive(item.href, item.matchPrefix);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`relative inline-flex items-center py-2 text-[15px] font-medium whitespace-nowrap transition-colors ${
                          active
                            ? "font-semibold text-[#0F2942]"
                            : "text-[#0F2942]/80 hover:text-[#0F2942]"
                        }`}
                      >
                        {item.label}
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 -bottom-0.5 h-[3px] rounded-full bg-[#C87D28]"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {/* Desktop Book a Shipment CTA */}
              <Link
                href={pathname === "/" ? "/#book-shipment" : "/book"}
                className="hidden shrink-0 items-center gap-2 rounded-lg bg-[#C87D28] px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-all hover:bg-[#B36C1D] hover:shadow-md lg:inline-flex"
              >
                <span>Book a Shipment</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              {/* Mobile Hamburger Popover Trigger (min 48x48 touch target) */}
              <button
                type="button"
                popoverTarget="mobile-primary-menu"
                popoverTargetAction="toggle"
                aria-controls="mobile-primary-menu"
                aria-expanded={menuOpen}
                aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-[#0F2942]/15 bg-[#FFFFFF] text-[#0F2942] transition-colors hover:bg-[#F4F6F8] lg:hidden"
              >
                {menuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>

              {/* Mobile Navigation Popover (Top-layer light dismiss + @starting-style animation) */}
              <ul
                ref={popoverRef}
                id="mobile-primary-menu"
                popover="auto"
                className="mobile-nav-popover space-y-1 lg:hidden"
              >
                {NAV_LINKS.map((item) => {
                  const active = isLinkActive(item.href, item.matchPrefix);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeMobileMenu}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-12 items-center justify-between rounded-lg px-4 text-base font-medium transition-colors ${
                          active
                            ? "border-l-4 border-[#C87D28] bg-[#F4F6F8] font-semibold text-[#0F2942]"
                            : "text-[#0F2942]/85 hover:bg-[#F4F6F8]"
                        }`}
                      >
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
                <li className="pt-2">
                  <Link
                    href={pathname === "/" ? "/#book-shipment" : "/book"}
                    onClick={closeMobileMenu}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#C87D28] px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-[#B36C1D]"
                  >
                    <span>Book a Shipment</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </header>
      </div>

      {/* Mobile Bottom Quick Action Navigation */}
      <nav
        aria-label="Mobile quick actions"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#0F2942]/12 bg-[#FFFFFF]/98 backdrop-blur-sm md:hidden"
      >
        <ul className="grid grid-cols-4">
          {[
            { href: "/", label: "Home", icon: Home },
            { href: "/track", label: "Track", icon: PackageSearch },
            { href: "/#services", label: "Services", icon: Truck },
            { href: "/contact", label: "Contact", icon: PhoneCall },
          ].map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href.replace("/#", "/"));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors ${
                    active ? "text-[#C87D28] font-semibold" : "text-[#0F2942]/75"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
