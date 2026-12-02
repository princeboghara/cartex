"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Headphones,
  Loader2,
  MapPin,
  Package,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import {
  TRACKING_STAGES,
  type BookingStatusCode,
  type ShipmentTypeCode,
} from "@/config/company";
import { IndiaMapSvg } from "@/components/IndiaMapSvg";
import { StatusBadge } from "@/components/StatusBadge";

export interface PublicTrackingEvent {
  id: number;
  status: BookingStatusCode;
  statusLabel: string;
  location: string;
  notes: string;
  updatedBy: string;
  createdAt: string;
}

export interface PublicTrackingShipment {
  referenceNo: string;
  pickupCity: string;
  deliveryCity: string;
  shipmentType: ShipmentTypeCode;
  shipmentTypeLabel: string;
  pickupDate: string;
  cargoCategory: string;
  weightKg: number;
  packageCount: number;
  customerDisplay: string;
  contactPhoneMasked: string;
  currentStatus: BookingStatusCode;
  currentStatusLabel: string;
  createdAt: string;
  updatedAt: string;
  events: PublicTrackingEvent[];
}

interface RecentBookingCookie {
  referenceNo: string;
  route: string;
}

interface TrackingViewProps {
  initialRef?: string;
  initialShipment?: PublicTrackingShipment | null;
  initialError?: string;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", { timeStyle: "short" }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function TrackingView({
  initialRef = "",
  initialShipment = null,
  initialError = "",
}: TrackingViewProps) {
  const uid = useId();
  const [query, setQuery] = useState(initialRef);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(initialError);
  const [shipment, setShipment] = useState<PublicTrackingShipment | null>(initialShipment);
  const [recentBookings, setRecentBookings] = useState<RecentBookingCookie[]>([]);

  const lookupReference = useCallback(async (refToFind: string) => {
    const cleaned = refToFind.trim().toUpperCase();
    if (!cleaned) {
      setErrorMsg("Please enter your CARTEX booking ID or tracking number.");
      setShipment(null);
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch(`/api/tracking/${encodeURIComponent(cleaned)}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        error?: string;
        shipment?: PublicTrackingShipment;
      };

      if (!res.ok || !data.shipment) {
        setShipment(null);
        setErrorMsg(data.error || "No shipment found for that tracking number.");
      } else {
        setShipment(data.shipment);
        setQuery(data.shipment.referenceNo);
      }
    } catch {
      setShipment(null);
      setErrorMsg("Unable to reach tracking service. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = sessionStorage.getItem("cartex_recent_bookings");
        if (raw) {
          const parsed = JSON.parse(raw) as RecentBookingCookie[];
          if (Array.isArray(parsed)) {
            setRecentBookings(parsed.slice(0, 3));
          }
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void lookupReference(query);
  };

  const normalizedCurrent =
    shipment?.currentStatus === "BOOKING_RECEIVED"
      ? "BOOKING_CONFIRMED"
      : shipment?.currentStatus;

  const currentStageIndex = shipment
    ? TRACKING_STAGES.findIndex((st) => st.code === normalizedCurrent)
    : -1;
  const isCancelled = normalizedCurrent === "CANCELLED";
  const latestEvent = shipment?.events[shipment.events.length - 1] ?? null;

  return (
    <div className="relative z-20 mx-auto -mt-10 max-w-6xl px-4 pb-16 sm:-mt-12 sm:px-6 lg:px-8">
      {/* Overlapping Search Bar matching Mockup #2 */}
      <section
        aria-labelledby={`${uid}-search-heading`}
        className="rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] p-5 shadow-[0_20px_50px_-15px_rgba(15,41,66,0.18)] sm:p-7"
      >
        <h2 id={`${uid}-search-heading`} className="visually-hidden">
          Search Shipment by Tracking Number
        </h2>

        <search>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor={`${uid}-ref-input`}
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
              >
                Tracking Number / Booking ID
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0F2942]/45"
                  aria-hidden="true"
                />
                <input
                  id={`${uid}-ref-input`}
                  name="ref"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Enter Tracking Number / Booking ID (e.g., CTX-261201-7K4M9)"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  className="cartex-field-control pl-10 uppercase tracking-wide"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#C87D28] px-7 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B36C1D] disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <span>Track Now</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        </search>

        {recentBookings.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#0F2942]/10 pt-3.5">
            <span className="text-xs font-semibold text-[#0F2942]/70">
              Your Recent Bookings:
            </span>
            {recentBookings.map((item) => (
              <button
                key={item.referenceNo}
                type="button"
                onClick={() => {
                  setQuery(item.referenceNo);
                  void lookupReference(item.referenceNo);
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[#0F2942]/15 bg-[#F4F6F8] px-3 py-1 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#C87D28] hover:bg-[#0F2942] hover:text-white"
              >
                <span>{item.referenceNo}</span>
                <span className="opacity-70">({item.route})</span>
              </button>
            ))}
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#b91c1c]/30 bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#b91c1c]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}
      </section>

      {/* Active Shipment Tracking Display matching Mockup #2 */}
      {shipment && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 space-y-6"
        >
          {/* Main 2-Column Timeline + Map Card */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column: Vertical 7-Stage Timeline */}
            <section
              aria-labelledby={`${uid}-timeline-heading`}
              className="rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] p-6 shadow-sm lg:col-span-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0F2942]/10 pb-4">
                <div>
                  <h2
                    id={`${uid}-timeline-heading`}
                    className="font-heading text-lg font-bold text-[#0F2942]"
                  >
                    Shipment Timeline
                  </h2>
                  <p className="text-xs text-[#0F2942]/65">
                    Event-based milestone history recorded by CARTEX Operations
                  </p>
                </div>
                <StatusBadge status={shipment.currentStatus} />
              </div>

              {isCancelled ? (
                <div className="mt-5 flex items-start gap-3 rounded-lg border border-[#b91c1c]/30 bg-[#fef2f2] p-4 text-sm text-[#b91c1c]">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-bold">This shipment booking was cancelled.</p>
                    <p className="mt-0.5 text-xs">
                      Check the recorded event log below or contact CARTEX support.
                    </p>
                  </div>
                </div>
              ) : (
                <ol className="mt-6 space-y-5">
                  {TRACKING_STAGES.map((stage, idx) => {
                    const isCompleted = currentStageIndex >= idx;
                    const isCurrent = currentStageIndex === idx;
                    const stageEvent = [...shipment.events]
                      .reverse()
                      .find(
                        (e) =>
                          (e.status === "BOOKING_RECEIVED" ? "BOOKING_CONFIRMED" : e.status) ===
                          stage.code
                      );

                    return (
                      <li
                        key={stage.code}
                        aria-current={isCurrent ? "step" : undefined}
                        className="relative flex items-start gap-4"
                      >
                        {/* Vertical connector line */}
                        {idx < TRACKING_STAGES.length - 1 && (
                          <span
                            aria-hidden="true"
                            className={`absolute left-[13px] top-8 bottom-[-22px] w-0.5 ${
                              currentStageIndex > idx ? "bg-[#C87D28]" : "bg-[#0F2942]/12"
                            }`}
                          />
                        )}

                        <span
                          className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isCurrent
                              ? "bg-[#C87D28] text-white ring-4 ring-[#C87D28]/20"
                              : isCompleted
                                ? "bg-[#0F2942] text-white"
                                : "border border-[#0F2942]/20 bg-[#F4F6F8] text-[#0F2942]/50"
                          }`}
                        >
                          {isCompleted ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            idx + 1
                          )}
                        </span>

                        <div className="min-w-0 flex-1 pb-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p
                              className={`font-heading text-sm font-bold ${
                                isCompleted ? "text-[#0F2942]" : "text-[#0F2942]/50"
                              }`}
                            >
                              {stage.label}
                            </p>
                            {stageEvent && (
                              <time
                                dateTime={stageEvent.createdAt}
                                className="text-xs font-medium text-[#0F2942]/65"
                              >
                                {formatDate(stageEvent.createdAt)} ·{" "}
                                {formatTime(stageEvent.createdAt)}
                              </time>
                            )}
                          </div>
                          {stageEvent ? (
                            <div className="mt-1 space-y-0.5 text-xs text-[#0F2942]/75">
                              <p className="font-semibold text-[#0F2942]/90">
                                {stageEvent.location}
                              </p>
                              <p>{stageEvent.notes}</p>
                            </div>
                          ) : (
                            <p className="mt-0.5 text-xs text-[#0F2942]/45">Awaiting milestone</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            {/* Right Column: Route Visualization & Recorded Checkpoint Callout */}
            <section
              aria-labelledby={`${uid}-route-heading`}
              className="flex flex-col rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] p-6 shadow-sm lg:col-span-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0F2942]/10 pb-4">
                <div>
                  <h2
                    id={`${uid}-route-heading`}
                    className="font-heading text-lg font-bold text-[#0F2942]"
                  >
                    Route & Latest Checkpoint
                  </h2>
                  <p className="text-xs text-[#0F2942]/65">
                    {shipment.pickupCity} → {shipment.deliveryCity}
                  </p>
                </div>
                <span className="rounded-md bg-[#F4F6F8] px-2.5 py-1 text-xs font-semibold text-[#0F2942]">
                  Operations Log Verified
                </span>
              </div>

              <div className="relative mt-5 flex-1 rounded-xl border border-[#0F2942]/10 bg-[#F4F6F8] p-5">
                <div className="mx-auto aspect-[10/11] max-w-[290px]">
                  <IndiaMapSvg variant="network" />
                </div>

                {/* Latest Recorded Status Callout (strictly real DB event data) */}
                {latestEvent && (
                  <div className="mt-4 rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C87D28]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-heading text-sm font-bold text-[#0F2942]">
                            {latestEvent.statusLabel}
                          </p>
                          <p className="text-xs font-semibold text-[#0F2942]/80">
                            Checkpoint: {latestEvent.location}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-[#0F2942]/65">
                        {formatDate(latestEvent.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#0F2942]/75">{latestEvent.notes}</p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Shipment Details Card + Visual Accent matching Mockup #2 */}
          <section
            aria-labelledby={`${uid}-details-heading`}
            className="overflow-hidden rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] shadow-sm"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="p-6 sm:p-7 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0F2942]/10 pb-4">
                  <h2
                    id={`${uid}-details-heading`}
                    className="font-heading text-lg font-bold text-[#0F2942]"
                  >
                    Shipment Details
                  </h2>
                  <span className="text-xs font-medium text-[#0F2942]/65">
                    Updated {formatDate(shipment.updatedAt)} at {formatTime(shipment.updatedAt)}
                  </span>
                </div>

                <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                      Tracking Number
                    </dt>
                    <dd className="mt-1 font-heading text-sm font-bold text-[#0F2942]">
                      {shipment.referenceNo}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                      Shipment Type
                    </dt>
                    <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#0F2942]">
                      <Truck className="h-4 w-4 text-[#C87D28]" aria-hidden="true" />
                      <span>{shipment.shipmentTypeLabel}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                      From
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#0F2942]">
                      {shipment.pickupCity}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                      To
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#0F2942]">
                      {shipment.deliveryCity}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                      Scheduled Pickup Date
                    </dt>
                    <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#0F2942]">
                      <Calendar className="h-4 w-4 text-[#C87D28]" aria-hidden="true" />
                      <span>{shipment.pickupDate}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                      Cargo Summary
                    </dt>
                    <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#0F2942]">
                      <Package className="h-4 w-4 text-[#C87D28]" aria-hidden="true" />
                      <span>
                        {shipment.cargoCategory} · {shipment.weightKg} kg ({shipment.packageCount}{" "}
                        pkg)
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                      Account / Contact (Privacy Masked)
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#0F2942]">
                      {shipment.customerDisplay} · {shipment.contactPhoneMasked}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                      Current Status
                    </dt>
                    <dd className="mt-1">
                      <StatusBadge status={shipment.currentStatus} />
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="relative min-h-48 lg:col-span-4">
                <Image
                  src="/images/service-cargo.jpg"
                  alt="CARTEX freight terminal operations"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
            </div>
          </section>

          {/* Chronological Operations Event Table */}
          <section
            aria-labelledby={`${uid}-history-heading`}
            className="rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] p-6 shadow-sm"
          >
            <h2 id={`${uid}-history-heading`} className="font-heading text-lg font-bold text-[#0F2942]">
              Complete Status History
            </h2>
            <ol className="mt-4 space-y-3">
              {[...shipment.events].reverse().map((evt, i) => (
                <li
                  key={evt.id}
                  className="flex items-start gap-3 rounded-lg border border-[#0F2942]/10 bg-[#F4F6F8] p-4"
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      i === 0 ? "bg-[#C87D28] text-white" : "bg-[#0F2942] text-white"
                    }`}
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-heading text-sm font-bold text-[#0F2942]">
                        {evt.statusLabel} —{" "}
                        <span className="font-semibold text-[#0F2942]/80">{evt.location}</span>
                      </p>
                      <time
                        dateTime={evt.createdAt}
                        className="text-xs font-medium text-[#0F2942]/65"
                      >
                        {formatDate(evt.createdAt)} · {formatTime(evt.createdAt)}
                      </time>
                    </div>
                    <p className="mt-1 text-sm text-[#0F2942]/80">{evt.notes}</p>
                    <p className="mt-1 text-[11px] font-medium text-[#0F2942]/60">
                      Updated by: {evt.updatedBy}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </motion.div>
      )}

      {/* Empty prompt */}
      {!shipment && !loading && !errorMsg && (
        <div className="mt-8 rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-8 text-center">
          <Package className="mx-auto h-10 w-10 text-[#0F2942]/45" aria-hidden="true" />
          <h2 className="font-heading mt-3 text-lg font-bold text-[#0F2942]">
            Enter a Tracking Reference Above
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#0F2942]/70">
            Search using any valid CARTEX booking reference ID to inspect verified milestone
            updates, or reserve a new consignment now.
          </p>
          <div className="mt-5">
            <Link
              href="/book"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F2942]/90"
            >
              <span>Book a New Shipment</span>
              <ArrowRight className="h-4 w-4 text-[#C87D28]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {/* Need Help? Support Band matching Mockup #2 */}
      <section
        aria-labelledby={`${uid}-help-heading`}
        className="mt-10 overflow-hidden rounded-xl bg-[#0F2942] p-6 text-white shadow-sm sm:flex sm:items-center sm:justify-between sm:p-8"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#C87D28]">
            <Headphones className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 id={`${uid}-help-heading`} className="font-heading text-xl font-bold">
              Need Help with Your Shipment?
            </h2>
            <p className="mt-1 text-sm text-white/80">
              Our logistics coordination desk is ready to assist with dispatch updates or booking
              changes.
            </p>
          </div>
        </div>

        <div className="mt-5 shrink-0 sm:mt-0">
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#C87D28] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B36C1D]"
          >
            <span>Contact Support</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
