"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Headphones,
  Lock,
  MapPin,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  COMPANY_CONFIG,
  NETWORK_CORRIDORS,
  SERVICES,
  WHY_CHOOSE_PILLARS,
  type NetworkCorridor,
} from "@/config/company";
import { IndiaMapSvg } from "@/components/IndiaMapSvg";

const PILLAR_ICONS = {
  "shield-check": ShieldCheck,
  "map-pin": MapPin,
  clock: Clock,
  lock: Lock,
  truck: Truck,
  headphones: Headphones,
};

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-headline"
      className="relative overflow-hidden bg-[#0F2942] text-white"
    >
      {/* Background Highway Freight Visual */}
      <div className="absolute inset-0">
        <Image
          src="/images/hero-truck.jpg"
          alt="CARTEX commercial freight semi-truck traveling on an open national highway at twilight"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-[72%_center] md:object-right"
        />
        {/* Crisp left-to-right gradient protecting headline contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0F2942] via-[#0F2942]/88 to-[#0F2942]/20 lg:via-[#0F2942]/75"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0F2942] to-transparent"
        />
      </div>

      {/* Subtle India Route Network Visual on Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[26%] top-6 hidden h-[330px] w-[300px] opacity-80 lg:block xl:right-[30%] xl:h-[380px] xl:w-[340px]"
      >
        <IndiaMapSvg variant="hero" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 sm:pb-28 sm:pt-20 lg:px-8 lg:pb-32 lg:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0F2942]/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white/95">
            <span className="h-2 w-2 rounded-full bg-[#C87D28]" aria-hidden="true" />
            <span>Fast · Safe · Reliable</span>
          </div>

          <h1
            id="hero-headline"
            className="font-heading mt-5 text-[clamp(2rem,1.4rem+2.5vw,3.5rem)] font-extrabold leading-[1.1] tracking-tight text-white"
          >
            Your Trusted Partner in{" "}
            <span className="text-[#C87D28]">Nationwide</span> Transportation
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            Reliable, efficient and secure transportation solutions designed to move your business
            forward.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#book-shipment"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#C87D28] px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#B36C1D] hover:shadow-lg sm:text-base"
            >
              <span>Book a Shipment</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <Link
              href="/track"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/30 bg-[#0F2942]/65 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10 sm:text-base"
            >
              <MapPin className="h-4 w-4 text-[#C87D28]" aria-hidden="true" />
              <span>Track Shipment</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-heading" className="bg-[#FFFFFF] py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-4">
          <span className="hidden h-px w-16 bg-[#C87D28]/60 sm:block" aria-hidden="true" />
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C87D28]">
              Logistics Capabilities
            </p>
            <h2
              id="services-heading"
              className="font-heading mt-1 text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl"
            >
              Our Services
            </h2>
          </div>
          <span className="hidden h-px w-16 bg-[#C87D28]/60 sm:block" aria-hidden="true" />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {SERVICES.map((service, index) => (
            <motion.article
              key={service.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.38, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#0F2942]/22 hover:shadow-lg"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F6F8]">
                <Image
                  src={service.image}
                  alt={service.imageAlt}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 20vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-heading text-lg font-bold leading-snug text-[#0F2942]">
                  {service.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#0F2942]/75">
                  {service.tagline}
                </p>

                <div className="mt-5 pt-3 border-t border-[#0F2942]/8">
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#0F2942] transition-colors group-hover:text-[#C87D28]"
                  >
                    <span>Learn More</span>
                    <ArrowRight
                      className="h-4 w-4 text-[#C87D28] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhyChooseSection() {
  return (
    <section
      aria-labelledby="why-choose-heading"
      className="border-y border-[#0F2942]/8 bg-[#F4F6F8] py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-4">
          <span className="hidden h-px w-16 bg-[#C87D28]/60 sm:block" aria-hidden="true" />
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C87D28]">
              Operational Standards
            </p>
            <h2
              id="why-choose-heading"
              className="font-heading mt-1 text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl"
            >
              Why Choose CARTEX?
            </h2>
          </div>
          <span className="hidden h-px w-16 bg-[#C87D28]/60 sm:block" aria-hidden="true" />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {WHY_CHOOSE_PILLARS.map((pillar, index) => {
            const Icon = PILLAR_ICONS[pillar.icon];
            return (
              <motion.div
                key={pillar.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
                className="group flex flex-col items-start rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-5 shadow-sm transition-all hover:border-[#C87D28]/45 hover:shadow-md xl:items-center xl:text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F4F6F8] text-[#0F2942] transition-colors group-hover:bg-[#0F2942] group-hover:text-[#C87D28]">
                  <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <h3 className="font-heading mt-4 text-base font-bold text-[#0F2942]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#0F2942]/75">
                  {pillar.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function NationwideNetworkSection() {
  const [selectedCorridor, setSelectedCorridor] = useState<NetworkCorridor>(
    NETWORK_CORRIDORS[2]
  );

  return (
    <section
      id="network"
      aria-labelledby="network-heading"
      className="bg-[#FFFFFF] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Interactive India Corridor Map */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-xl border border-[#0F2942]/10 bg-[#F4F6F8] p-6 sm:p-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0F2942]/70">
                  India Corridor Overview
                </span>
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#0F2942]/75">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C87D28]" aria-hidden="true" />
                  <span>Select a zone marker to inspect placeholder details</span>
                </span>
              </div>

              <div className="mx-auto aspect-[10/11] max-w-[380px]">
                <IndiaMapSvg
                  variant="network"
                  activeCorridorId={selectedCorridor.id}
                  onSelectCorridor={setSelectedCorridor}
                />
              </div>
            </div>
          </motion.div>

          {/* Corridor Details & Controls */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C87D28]">
                Nationwide Connectivity
              </p>
              <h2
                id="network-heading"
                className="font-heading mt-1 text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl"
              >
                Connected Freight Corridors Across India
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#0F2942]/75">
                CARTEX coordinates commercial road transportation across major Indian transit zones.
                Regional hub addresses and localized route schedules are structured below as
                editable configuration placeholders.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {NETWORK_CORRIDORS.map((corridor) => {
                const isSelected = corridor.id === selectedCorridor.id;
                return (
                  <button
                    key={corridor.id}
                    type="button"
                    onClick={() => setSelectedCorridor(corridor)}
                    aria-pressed={isSelected}
                    className={`flex min-h-12 flex-col items-start rounded-lg border p-3.5 text-left transition-all ${
                      isSelected
                        ? "border-[#C87D28] bg-[#0F2942] text-white shadow-sm"
                        : "border-[#0F2942]/12 bg-[#F4F6F8] text-[#0F2942] hover:border-[#0F2942]/30"
                    }`}
                  >
                    <span className="font-heading text-sm font-bold">{corridor.zone}</span>
                    <span
                      className={`mt-0.5 text-xs ${
                        isSelected ? "text-white/80" : "text-[#0F2942]/70"
                      }`}
                    >
                      {corridor.hubPlaceholder}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Corridor Inspection Card */}
            <div className="rounded-xl border border-[#0F2942]/12 bg-[#F4F6F8] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-lg font-bold text-[#0F2942]">
                  {selectedCorridor.label}
                </h3>
                <span className="rounded-md bg-[#C87D28] px-2.5 py-1 text-xs font-semibold text-white">
                  {selectedCorridor.zone}
                </span>
              </div>
              <p className="mt-2 text-sm text-[#0F2942]/80">
                Hub Assignment: <strong>{selectedCorridor.hubPlaceholder}</strong>
              </p>
              <p className="mt-1 text-sm text-[#0F2942]/75">
                {selectedCorridor.coveragePlaceholder}
              </p>
              <div className="mt-4">
                <a
                  href="#book-shipment"
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:text-[#C87D28]"
                >
                  <span>Request Booking on This Corridor</span>
                  <ArrowRight className="h-4 w-4 text-[#C87D28]" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-[#0F2942]/8 bg-[#F4F6F8] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Corporate Fleet Photography */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-2 shadow-md">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg">
                <Image
                  src="/images/about-truck.jpg"
                  alt="CARTEX commercial freight semi-truck traveling over an elevated highway bridge"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </motion.div>

          {/* Corporate Overview & Editable Placeholders */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C87D28]">
                Corporate Profile
              </p>
              <h2
                id="about-heading"
                className="font-heading mt-1 text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl"
              >
                {COMPANY_CONFIG.about.heading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#0F2942]/80">
                {COMPANY_CONFIG.about.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-4">
                <h3 className="font-heading text-sm font-bold uppercase tracking-wide text-[#0F2942]">
                  {COMPANY_CONFIG.about.missionTitle}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#0F2942]/75">
                  {COMPANY_CONFIG.about.missionText}
                </p>
              </div>
              <div className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-4">
                <h3 className="font-heading text-sm font-bold uppercase tracking-wide text-[#0F2942]">
                  {COMPANY_CONFIG.about.commitmentTitle}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#0F2942]/75">
                  {COMPANY_CONFIG.about.commitmentText}
                </p>
              </div>
            </div>

            {/* Editable Corporate Information Placeholders */}
            <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-4 sm:grid-cols-2">
              {COMPANY_CONFIG.about.placeholders.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                    {item.label}
                  </dt>
                  <dd className="mt-0.5 text-xs font-medium text-[#0F2942]">{item.value}</dd>
                </div>
              ))}
            </dl>

            <div>
              <Link
                href="/about"
                className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#C87D28] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B36C1D]"
              >
                <span>Know More</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function CtaSection() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="relative overflow-hidden bg-[#0F2942] text-white"
    >
      <div className="absolute inset-0">
        <Image
          src="/images/cta-truck.jpg"
          alt="CARTEX highway semi-truck traveling along a dusk expressway"
          fill
          loading="lazy"
          sizes="100vw"
          className="object-cover object-right opacity-85"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0F2942] via-[#0F2942]/92 to-[#0F2942]/25"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl"
        >
          <h2
            id="cta-heading"
            className="font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
          >
            Move Your Cargo with <span className="text-[#C87D28]">Confidence.</span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-white/85">
            Partner with CARTEX for dependable transportation solutions.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              href="/book"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#C87D28] px-6 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#B36C1D]"
            >
              <span>Book a Shipment</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/30 bg-[#0F2942]/70 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10"
            >
              <span>Contact Us</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
