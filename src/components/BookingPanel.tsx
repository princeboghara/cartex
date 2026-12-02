"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Globe,
  Loader2,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  User,
} from "lucide-react";
import {
  CARGO_CATEGORIES,
  INDIAN_CITIES,
  SERVICES,
  SHIPMENT_TYPE_LABELS,
  type ShipmentTypeCode,
} from "@/config/company";
import { StatusBadge } from "@/components/StatusBadge";
import type { BookingWithEvents } from "@/lib/db";
import { useAccessibleFormSync } from "@/lib/form-a11y";
import { getTodayIsoDate, normalizePhoneDigits } from "@/lib/validation";

interface BookingPanelProps {
  initialShipmentType?: ShipmentTypeCode;
  initialFrom?: string;
  initialTo?: string;
  variant?: "hero-integrated" | "standalone";
}

interface FormValues {
  pickupCity: string;
  pickupAddress: string;
  pickupContactName: string;
  pickupContactPhone: string;
  deliveryCity: string;
  deliveryAddress: string;
  deliveryContactName: string;
  deliveryContactPhone: string;
  shipmentType: ShipmentTypeCode | "";
  pickupDate: string;
  cargoCategory: string;
  weightKg: string;
  packageCount: string;
  cargoDetails: string;
  specialInstructions: string;
  customerName: string;
  companyName: string;
  contactPhone: string;
  contactEmail: string;
  bookingNotes: string;
}

const CITY_SUGGESTIONS = INDIAN_CITIES.filter(
  (c) => c !== "Other City / Custom Location"
);

function makeIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `ctx-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function BookingPanel({
  initialShipmentType,
  initialFrom = "",
  initialTo = "",
  variant = "hero-integrated",
}: BookingPanelProps) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement | null>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  useAccessibleFormSync(formRef);

  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => makeIdempotencyKey());
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [pickupSameAsCustomer, setPickupSameAsCustomer] = useState(false);

  const [values, setValues] = useState<FormValues>({
    pickupCity: initialFrom,
    pickupAddress: "",
    pickupContactName: "",
    pickupContactPhone: "",
    deliveryCity: initialTo,
    deliveryAddress: "",
    deliveryContactName: "",
    deliveryContactPhone: "",
    shipmentType: initialShipmentType ?? "",
    pickupDate: "",
    cargoCategory: CARGO_CATEGORIES[0],
    weightKg: "",
    packageCount: "1",
    cargoDetails: "",
    specialInstructions: "",
    customerName: "",
    companyName: "",
    contactPhone: "",
    contactEmail: "",
    bookingNotes: "",
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingWithEvents | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const minDate = getTodayIsoDate();

  const updateField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((prev) => {
      const next = { ...prev, [key]: value };
      if (pickupSameAsCustomer) {
        if (key === "customerName") next.pickupContactName = value;
        if (key === "contactPhone") next.pickupContactPhone = value;
      }
      return next;
    });
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setSubmitError("");
  };

  const focusStepHeading = () => {
    requestAnimationFrame(() => {
      stepHeadingRef.current?.focus();
    });
  };

  const focusFirstError = (errors: Record<string, string>) => {
    const firstKey = Object.keys(errors)[0];
    if (!firstKey || !formRef.current) return;
    const el = formRef.current.querySelector<HTMLElement>(`[data-field="${firstKey}"]`);
    el?.focus();
  };

  const validateStep1 = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (values.pickupCity.trim().length < 2) {
      errors.pickupCity = "Please select or enter a pickup city.";
    }
    if (values.deliveryCity.trim().length < 2) {
      errors.deliveryCity = "Please select or enter a delivery city.";
    }
    if (!values.shipmentType) {
      errors.shipmentType = "Please choose a shipment service type.";
    }
    if (!values.pickupDate) {
      errors.pickupDate = "Please select a preferred pickup date.";
    } else if (values.pickupDate < minDate) {
      errors.pickupDate = "Pickup date cannot be in the past.";
    }
    return errors;
  };

  const validateStep2 = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (values.pickupAddress.trim().length < 5) {
      errors.pickupAddress = "Please enter the full pickup street address or facility.";
    }
    if (values.pickupContactName.trim().length < 2) {
      errors.pickupContactName = "Please enter the pickup contact person's name.";
    }
    const pDigits = normalizePhoneDigits(values.pickupContactPhone);
    if (pDigits.length < 10 || pDigits.length > 15) {
      errors.pickupContactPhone = "Enter a valid 10 to 15 digit pickup contact number.";
    }

    if (values.deliveryAddress.trim().length < 5) {
      errors.deliveryAddress = "Please enter the full delivery street address or facility.";
    }
    if (values.deliveryContactName.trim().length < 2) {
      errors.deliveryContactName = "Please enter the delivery contact person's name.";
    }
    const dDigits = normalizePhoneDigits(values.deliveryContactPhone);
    if (dDigits.length < 10 || dDigits.length > 15) {
      errors.deliveryContactPhone = "Enter a valid 10 to 15 digit delivery contact number.";
    }

    if (!values.cargoCategory) {
      errors.cargoCategory = "Please select a goods category.";
    }
    const weight = Number(values.weightKg);
    if (!values.weightKg || !Number.isFinite(weight) || weight < 1 || weight > 100000) {
      errors.weightKg = "Enter an estimated weight between 1 and 100,000 kg.";
    }
    const pkg = Number(values.packageCount || "1");
    if (!Number.isInteger(pkg) || pkg < 1 || pkg > 10000) {
      errors.packageCount = "Enter a valid package or pallet count (1 to 10,000).";
    }
    if (values.cargoDetails.trim().length < 4) {
      errors.cargoDetails = "Please describe the goods being transported.";
    }
    return errors;
  };

  const validateStep3 = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (values.customerName.trim().length < 2) {
      errors.customerName = "Please enter the booking customer's full name.";
    }
    const phoneDigits = normalizePhoneDigits(values.contactPhone);
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      errors.contactPhone = "Enter a valid 10 to 15 digit customer phone number.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contactEmail.trim())) {
      errors.contactEmail = "Enter an email address in the format name@company.com.";
    }
    return errors;
  };

  const handleNextStep = (targetStep: 2 | 3) => {
    const errors = targetStep === 2 ? validateStep1() : validateStep2();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      focusFirstError(errors);
      return;
    }
    setFieldErrors({});
    setStep(targetStep);
    focusStepHeading();
  };

  const handlePrevStep = (targetStep: 1 | 2) => {
    setFieldErrors({});
    setStep(targetStep);
    focusStepHeading();
  };

  const handleToggleSameAsCustomer = (checked: boolean) => {
    setPickupSameAsCustomer(checked);
    if (checked) {
      setValues((prev) => ({
        ...prev,
        pickupContactName: prev.customerName || prev.pickupContactName,
        pickupContactPhone: prev.contactPhone || prev.pickupContactPhone,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (step === 1) {
      handleNextStep(2);
      return;
    }
    if (step === 2) {
      handleNextStep(3);
      return;
    }

    const errors = {
      ...validateStep1(),
      ...validateStep2(),
      ...validateStep3(),
    };
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      focusFirstError(errors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          pickupCity: values.pickupCity.trim(),
          pickupAddress: values.pickupAddress.trim(),
          pickupContactName: values.pickupContactName.trim(),
          pickupContactPhone: values.pickupContactPhone.trim(),
          deliveryCity: values.deliveryCity.trim(),
          deliveryAddress: values.deliveryAddress.trim(),
          deliveryContactName: values.deliveryContactName.trim(),
          deliveryContactPhone: values.deliveryContactPhone.trim(),
          shipmentType: values.shipmentType,
          pickupDate: values.pickupDate,
          cargoCategory: values.cargoCategory,
          cargoDetails: values.cargoDetails.trim(),
          weightKg: Number(values.weightKg),
          packageCount: Number(values.packageCount || "1"),
          specialInstructions: values.specialInstructions.trim(),
          customerName: values.customerName.trim(),
          companyName: values.companyName.trim(),
          contactPhone: values.contactPhone.trim(),
          contactEmail: values.contactEmail.trim(),
          bookingNotes: values.bookingNotes.trim(),
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        fieldErrors?: Record<string, string>;
        booking?: BookingWithEvents;
      };

      if (!response.ok || !data.booking) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setSubmitError(data.error || "Unable to complete booking. Please review your entries.");
        setIsSubmitting(false);
        return;
      }

      setConfirmedBooking(data.booking);
      try {
        const storedRaw = sessionStorage.getItem("cartex_recent_bookings");
        const parsed = storedRaw ? (JSON.parse(storedRaw) as unknown[]) : [];
        const list = Array.isArray(parsed)
          ? (parsed as { referenceNo: string }[]).filter(
              (item) => item.referenceNo !== data.booking?.referenceNo
            )
          : [];
        const nextList = [
          {
            referenceNo: data.booking.referenceNo,
            receiptToken: data.booking.receiptToken,
            route: `${data.booking.pickupCity} → ${data.booking.deliveryCity}`,
            createdAt: data.booking.createdAt,
          },
          ...list,
        ].slice(0, 5);
        sessionStorage.setItem("cartex_recent_bookings", JSON.stringify(nextList));
      } catch {
        // Ignore storage unavailable errors
      }
    } catch {
      setSubmitError("Network error while submitting booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyRef = async (refNo: string) => {
    try {
      await navigator.clipboard.writeText(refNo);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2400);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleResetNewBooking = () => {
    setConfirmedBooking(null);
    setIdempotencyKey(makeIdempotencyKey());
    setStep(1);
    setFieldErrors({});
    setSubmitError("");
    setValues((prev) => ({
      ...prev,
      pickupAddress: "",
      deliveryAddress: "",
      cargoDetails: "",
      specialInstructions: "",
      bookingNotes: "",
      weightKg: "",
      packageCount: "1",
    }));
  };

  const outerClasses =
    variant === "hero-integrated"
      ? "relative z-20 mx-auto -mt-10 max-w-7xl px-4 sm:-mt-14 sm:px-6 lg:px-8"
      : "relative z-20 mx-auto -mt-10 max-w-6xl px-4 sm:-mt-14 sm:px-6 lg:px-8";

  if (confirmedBooking) {
    return (
      <section
        id="book-shipment"
        aria-labelledby={`${uid}-confirm-title`}
        className={outerClasses}
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] p-6 shadow-[0_24px_60px_-15px_rgba(15,41,66,0.18)] sm:p-8"
        >
          <div className="flex flex-col gap-6 border-b border-[#0F2942]/10 pb-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#0F2942] text-[#C87D28]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#C87D28]">
                    Dispatch Confirmation
                  </p>
                  <StatusBadge status={confirmedBooking.currentStatus} />
                </div>
                <h2
                  id={`${uid}-confirm-title`}
                  className="font-heading mt-1 text-2xl font-bold text-[#0F2942]"
                >
                  Shipment Booking Confirmed
                </h2>
                <p className="mt-1 text-sm text-[#0F2942]/75">
                  Your booking has been stored in our dispatch system and assigned a unique tracking
                  reference.
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-[#C87D28]/35 bg-[#F4F6F8] px-4 py-3">
              <p className="text-xs font-medium text-[#0F2942]/70">Booking Reference ID</p>
              <div className="mt-1 flex items-center gap-3">
                <span className="font-heading text-lg font-bold tracking-wide text-[#0F2942]">
                  {confirmedBooking.referenceNo}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyRef(confirmedBooking.referenceNo)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[#0F2942]/15 bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#0F2942] transition-colors hover:bg-[#0F2942] hover:text-white"
                >
                  {copiedRef ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#C87D28]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg bg-[#F4F6F8] p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                Pickup Details
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#0F2942]">
                {confirmedBooking.pickupCity}
              </dd>
              <dd className="mt-0.5 text-xs text-[#0F2942]/75">{confirmedBooking.pickupAddress}</dd>
              <dd className="mt-1 text-xs font-medium text-[#0F2942]/80">
                {confirmedBooking.pickupContactName} · {confirmedBooking.pickupContactPhone}
              </dd>
            </div>
            <div className="rounded-lg bg-[#F4F6F8] p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                Delivery Details
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#0F2942]">
                {confirmedBooking.deliveryCity}
              </dd>
              <dd className="mt-0.5 text-xs text-[#0F2942]/75">
                {confirmedBooking.deliveryAddress}
              </dd>
              <dd className="mt-1 text-xs font-medium text-[#0F2942]/80">
                {confirmedBooking.deliveryContactName} · {confirmedBooking.deliveryContactPhone}
              </dd>
            </div>
            <div className="rounded-lg bg-[#F4F6F8] p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                Service & Schedule
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#0F2942]">
                {SHIPMENT_TYPE_LABELS[confirmedBooking.shipmentType]}
              </dd>
              <dd className="mt-0.5 text-xs text-[#0F2942]/75">
                Pickup Date: {confirmedBooking.pickupDate}
              </dd>
              <dd className="mt-1 text-xs text-[#0F2942]/75">
                {confirmedBooking.weightKg} kg · {confirmedBooking.packageCount} pkg(s)
              </dd>
            </div>
            <div className="rounded-lg bg-[#F4F6F8] p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/60">
                Customer Contact
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#0F2942]">
                {confirmedBooking.customerName}
              </dd>
              {confirmedBooking.companyName && (
                <dd className="mt-0.5 text-xs text-[#0F2942]/75">
                  {confirmedBooking.companyName}
                </dd>
              )}
              <dd className="mt-0.5 text-xs text-[#0F2942]/75">
                {confirmedBooking.contactPhone} · {confirmedBooking.contactEmail}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/track?ref=${encodeURIComponent(confirmedBooking.referenceNo)}`}
                className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#C87D28] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B36C1D]"
              >
                <span>Track This Shipment</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/bookings/${encodeURIComponent(confirmedBooking.referenceNo)}?token=${encodeURIComponent(confirmedBooking.receiptToken)}`}
                className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-[#0F2942]/20 bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#0F2942] transition-colors hover:bg-[#F4F6F8]"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>View Full Receipt</span>
              </Link>
            </div>
            <button
              type="button"
              onClick={handleResetNewBooking}
              className="inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold text-[#0F2942]/75 transition-colors hover:bg-[#F4F6F8] hover:text-[#0F2942]"
            >
              Book Another Shipment
            </button>
          </div>
        </motion.div>
      </section>
    );
  }

  return (
    <section
      id="book-shipment"
      aria-labelledby={`${uid}-booking-heading`}
      className={outerClasses}
    >
      <div className="overflow-hidden rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] shadow-[0_24px_60px_-15px_rgba(15,41,66,0.16)]">
        <div
          className={
            variant === "standalone"
              ? "grid grid-cols-1 lg:grid-cols-12"
              : "block"
          }
        >
          {/* Standalone Trust Rail matching Mockup #1 */}
          {variant === "standalone" && (
            <aside className="border-b border-[#0F2942]/10 bg-[#F4F6F8] p-6 sm:p-8 lg:col-span-4 lg:border-b-0 lg:border-r">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C87D28]">
                CARTEX Dispatch Standards
              </p>
              <h2 className="font-heading mt-1 text-xl font-bold text-[#0F2942]">
                Structured Freight Booking
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#0F2942]/75">
                Provide pickup, delivery, and consignment details to generate an instant
                reference tracked across every hub milestone.
              </p>

              <ul className="mt-6 space-y-5">
                {[
                  {
                    icon: Clock,
                    title: "On-Time Delivery",
                    desc: "Disciplined corridor scheduling and pickup adherence.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Safe & Secure",
                    desc: "Verified pickup and delivery contacts at every handoff.",
                  },
                  {
                    icon: Globe,
                    title: "Nationwide Coverage",
                    desc: "Coordinated FTL, PTL, and Express freight across India.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#0F2942]/12 bg-[#FFFFFF] text-[#0F2942]">
                        <Icon className="h-5 w-5 text-[#C87D28]" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-heading text-sm font-bold text-[#0F2942]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#0F2942]/70">
                          {item.desc}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </aside>
          )}

          {/* Main Booking Form Area */}
          <div className={variant === "standalone" ? "p-5 sm:p-7 lg:col-span-8 lg:p-8" : "p-5 sm:p-7 lg:p-8"}>
            {/* Header Row + Multi-Step Progress */}
            <div className="flex flex-col gap-4 border-b border-[#0F2942]/10 pb-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0F2942] text-white">
                  <Package className="h-5 w-5 text-[#C87D28]" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id={`${uid}-booking-heading`}
                    className="font-heading text-xl font-bold text-[#0F2942] sm:text-2xl"
                  >
                    Shipment Booking Form
                  </h2>
                  <p className="text-xs text-[#0F2942]/70 sm:text-sm">
                    Complete all 3 steps to receive an instant CARTEX tracking number.
                  </p>
                </div>
              </div>

              <nav aria-label="Booking progress">
                <ol className="flex flex-wrap items-center gap-2">
                  {[
                    { num: 1 as const, label: "Route & Service" },
                    { num: 2 as const, label: "Locations & Cargo" },
                    { num: 3 as const, label: "Contact & Confirm" },
                  ].map((s) => {
                    const isActive = step === s.num;
                    const isDone = step > s.num;
                    return (
                      <li
                        key={s.num}
                        aria-current={isActive ? "step" : undefined}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isActive
                            ? "bg-[#0F2942] text-white"
                            : isDone
                              ? "border border-[#C87D28]/40 bg-[#F4F6F8] text-[#0F2942]"
                              : "bg-[#F4F6F8] text-[#0F2942]/60"
                        }`}
                      >
                        <span
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                            isActive || isDone
                              ? "bg-[#C87D28] text-white"
                              : "bg-[#0F2942]/12 text-[#0F2942]"
                          }`}
                        >
                          {isDone ? <Check className="h-3 w-3" aria-hidden="true" /> : s.num}
                        </span>
                        <span>{s.label}</span>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>

            {/* Shared searchable city datalist */}
            <datalist id={`${uid}-cities`}>
              {CITY_SUGGESTIONS.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>

            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              aria-labelledby={`${uid}-booking-heading`}
              className="mt-6"
            >
              {submitError && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#b91c1c]/30 bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#b91c1c]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <AnimatePresence mode="wait" initial={false}>
                {/* STEP 1: Route & Service Selection */}
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h3 ref={stepHeadingRef} tabIndex={-1} className="visually-hidden">
                      Step 1: Route and Service Selection
                    </h3>

                    <div
                      className={
                        variant === "hero-integrated"
                          ? "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:items-start"
                          : "grid grid-cols-1 gap-4 sm:grid-cols-2"
                      }
                    >
                      {/* Pickup City (Searchable) */}
                      <div
                        className={`cartex-field-group ${
                          variant === "hero-integrated" ? "lg:col-span-3" : ""
                        }`}
                      >
                        <label
                          htmlFor={`${uid}-pickup-city`}
                          className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          <MapPin className="h-3.5 w-3.5 text-[#C87D28]" aria-hidden="true" />
                          <span>
                            Pickup City <span aria-hidden="true">*</span>
                          </span>
                        </label>
                        <input
                          id={`${uid}-pickup-city`}
                          name="pickupCity"
                          list={`${uid}-cities`}
                          data-field="pickupCity"
                          type="text"
                          required
                          autoComplete="address-level2"
                          value={values.pickupCity}
                          onChange={(e) => updateField("pickupCity", e.target.value)}
                          placeholder="Search or enter city"
                          data-error={`${uid}-pickup-err`}
                          data-server-invalid={fieldErrors.pickupCity ? "true" : undefined}
                          className="cartex-field-control"
                        />
                        <div
                          id={`${uid}-pickup-err`}
                          className="cartex-error-msg"
                          data-visible={fieldErrors.pickupCity ? "true" : undefined}
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{fieldErrors.pickupCity || "Please enter a pickup city."}</span>
                        </div>
                      </div>

                      {/* Delivery City (Searchable) */}
                      <div
                        className={`cartex-field-group ${
                          variant === "hero-integrated" ? "lg:col-span-3" : ""
                        }`}
                      >
                        <label
                          htmlFor={`${uid}-delivery-city`}
                          className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          <MapPin className="h-3.5 w-3.5 text-[#0F2942]" aria-hidden="true" />
                          <span>
                            Delivery City <span aria-hidden="true">*</span>
                          </span>
                        </label>
                        <input
                          id={`${uid}-delivery-city`}
                          name="deliveryCity"
                          list={`${uid}-cities`}
                          data-field="deliveryCity"
                          type="text"
                          required
                          autoComplete="address-level2"
                          value={values.deliveryCity}
                          onChange={(e) => updateField("deliveryCity", e.target.value)}
                          placeholder="Search or enter city"
                          data-error={`${uid}-delivery-err`}
                          data-server-invalid={fieldErrors.deliveryCity ? "true" : undefined}
                          className="cartex-field-control"
                        />
                        <div
                          id={`${uid}-delivery-err`}
                          className="cartex-error-msg"
                          data-visible={fieldErrors.deliveryCity ? "true" : undefined}
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {fieldErrors.deliveryCity || "Please enter a delivery city."}
                          </span>
                        </div>
                      </div>

                      {/* Shipment Type */}
                      <div
                        className={`cartex-field-group ${
                          variant === "hero-integrated" ? "lg:col-span-2" : ""
                        }`}
                      >
                        <label
                          htmlFor={`${uid}-shipment-type`}
                          className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          <Truck className="h-3.5 w-3.5 text-[#C87D28]" aria-hidden="true" />
                          <span>
                            Shipment Type <span aria-hidden="true">*</span>
                          </span>
                        </label>
                        <select
                          id={`${uid}-shipment-type`}
                          name="shipmentType"
                          data-field="shipmentType"
                          required
                          value={values.shipmentType}
                          onChange={(e) =>
                            updateField("shipmentType", e.target.value as ShipmentTypeCode | "")
                          }
                          data-error={`${uid}-type-err`}
                          data-server-invalid={fieldErrors.shipmentType ? "true" : undefined}
                          className="cartex-field-control"
                        >
                          <option value="" disabled>
                            FTL / PTL / Express
                          </option>
                          {SERVICES.map((svc) => (
                            <option key={svc.code} value={svc.code}>
                              {svc.title}
                            </option>
                          ))}
                        </select>
                        <div
                          id={`${uid}-type-err`}
                          className="cartex-error-msg"
                          data-visible={fieldErrors.shipmentType ? "true" : undefined}
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {fieldErrors.shipmentType || "Please select a shipment type."}
                          </span>
                        </div>
                      </div>

                      {/* Pickup Date */}
                      <div
                        className={`cartex-field-group ${
                          variant === "hero-integrated" ? "lg:col-span-2" : ""
                        }`}
                      >
                        <label
                          htmlFor={`${uid}-pickup-date`}
                          className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          <Calendar className="h-3.5 w-3.5 text-[#C87D28]" aria-hidden="true" />
                          <span>
                            Pickup Date <span aria-hidden="true">*</span>
                          </span>
                        </label>
                        <input
                          id={`${uid}-pickup-date`}
                          name="pickupDate"
                          data-field="pickupDate"
                          type="date"
                          required
                          min={minDate}
                          value={values.pickupDate}
                          onChange={(e) => updateField("pickupDate", e.target.value)}
                          data-error={`${uid}-date-err`}
                          data-server-invalid={fieldErrors.pickupDate ? "true" : undefined}
                          className="cartex-field-control"
                        />
                        <div
                          id={`${uid}-date-err`}
                          className="cartex-error-msg"
                          data-visible={fieldErrors.pickupDate ? "true" : undefined}
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {fieldErrors.pickupDate || "Please choose a valid pickup date."}
                          </span>
                        </div>
                      </div>

                      {/* Continue Button */}
                      <div
                        className={
                          variant === "hero-integrated"
                            ? "lg:col-span-2 lg:pt-[22px]"
                            : "sm:col-span-2 flex justify-end pt-2"
                        }
                      >
                        <button
                          type="button"
                          onClick={() => handleNextStep(2)}
                          className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#C87D28] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#B36C1D] hover:shadow-md ${
                            variant === "hero-integrated" ? "w-full" : "w-full sm:w-auto"
                          }`}
                        >
                          <span>Continue</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STEP 2: Pickup/Delivery Contacts & Shipment Details */}
                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F4F6F8] px-4 py-3">
                      <h3
                        ref={stepHeadingRef}
                        tabIndex={-1}
                        className="font-heading text-sm font-bold text-[#0F2942] focus:outline-none"
                      >
                        Step 2: Pickup, Delivery & Shipment Details
                      </h3>
                      <p className="text-xs font-medium text-[#0F2942]/75">
                        <strong className="text-[#0F2942]">{values.pickupCity}</strong> →{" "}
                        <strong className="text-[#0F2942]">{values.deliveryCity}</strong> ·{" "}
                        {values.shipmentType ? SHIPMENT_TYPE_LABELS[values.shipmentType] : ""} ·{" "}
                        {values.pickupDate}
                      </p>
                    </div>

                    {/* Pickup & Delivery Fieldsets */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                      <fieldset className="space-y-4 rounded-xl border border-[#0F2942]/10 bg-[#F4F6F8]/55 p-4">
                        <legend className="px-1.5 font-heading text-xs font-bold uppercase tracking-wider text-[#0F2942]">
                          Pickup Point ({values.pickupCity})
                        </legend>

                        <div className="cartex-field-group">
                          <label
                            htmlFor={`${uid}-pickup-address`}
                            className="mb-1 block text-xs font-semibold text-[#0F2942]"
                          >
                            Pickup Street Address / Facility <span aria-hidden="true">*</span>
                          </label>
                          <input
                            id={`${uid}-pickup-address`}
                            name="pickupAddress"
                            data-field="pickupAddress"
                            type="text"
                            required
                            autoComplete="street-address"
                            value={values.pickupAddress}
                            onChange={(e) => updateField("pickupAddress", e.target.value)}
                            placeholder="Plot / Warehouse No., Industrial Area"
                            data-error={`${uid}-pickup-addr-err`}
                            data-server-invalid={fieldErrors.pickupAddress ? "true" : undefined}
                            className="cartex-field-control"
                          />
                          <div
                            id={`${uid}-pickup-addr-err`}
                            className="cartex-error-msg"
                            data-visible={fieldErrors.pickupAddress ? "true" : undefined}
                          >
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              {fieldErrors.pickupAddress || "Please enter the pickup address."}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="cartex-field-group">
                            <label
                              htmlFor={`${uid}-pickup-contact-name`}
                              className="mb-1 block text-xs font-semibold text-[#0F2942]"
                            >
                              Pickup Contact Person <span aria-hidden="true">*</span>
                            </label>
                            <input
                              id={`${uid}-pickup-contact-name`}
                              name="pickupContactName"
                              data-field="pickupContactName"
                              type="text"
                              required
                              value={values.pickupContactName}
                              onChange={(e) => updateField("pickupContactName", e.target.value)}
                              placeholder="Dispatch Supervisor"
                              data-error={`${uid}-pickup-cname-err`}
                              data-server-invalid={fieldErrors.pickupContactName ? "true" : undefined}
                              className="cartex-field-control"
                            />
                            <div
                              id={`${uid}-pickup-cname-err`}
                              className="cartex-error-msg"
                              data-visible={fieldErrors.pickupContactName ? "true" : undefined}
                            >
                              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>
                                {fieldErrors.pickupContactName || "Enter pickup contact name."}
                              </span>
                            </div>
                          </div>

                          <div className="cartex-field-group">
                            <label
                              htmlFor={`${uid}-pickup-contact-phone`}
                              className="mb-1 block text-xs font-semibold text-[#0F2942]"
                            >
                              Pickup Contact Phone <span aria-hidden="true">*</span>
                            </label>
                            <input
                              id={`${uid}-pickup-contact-phone`}
                              name="pickupContactPhone"
                              data-field="pickupContactPhone"
                              type="tel"
                              inputMode="tel"
                              required
                              value={values.pickupContactPhone}
                              onChange={(e) => updateField("pickupContactPhone", e.target.value)}
                              placeholder="+91 98XXXXXXXX"
                              data-error={`${uid}-pickup-cphone-err`}
                              data-server-invalid={fieldErrors.pickupContactPhone ? "true" : undefined}
                              className="cartex-field-control"
                            />
                            <div
                              id={`${uid}-pickup-cphone-err`}
                              className="cartex-error-msg"
                              data-visible={fieldErrors.pickupContactPhone ? "true" : undefined}
                            >
                              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>
                                {fieldErrors.pickupContactPhone || "Enter valid pickup number."}
                              </span>
                            </div>
                          </div>
                        </div>
                      </fieldset>

                      <fieldset className="space-y-4 rounded-xl border border-[#0F2942]/10 bg-[#F4F6F8]/55 p-4">
                        <legend className="px-1.5 font-heading text-xs font-bold uppercase tracking-wider text-[#0F2942]">
                          Delivery Point ({values.deliveryCity})
                        </legend>

                        <div className="cartex-field-group">
                          <label
                            htmlFor={`${uid}-delivery-address`}
                            className="mb-1 block text-xs font-semibold text-[#0F2942]"
                          >
                            Delivery Street Address / Facility <span aria-hidden="true">*</span>
                          </label>
                          <input
                            id={`${uid}-delivery-address`}
                            name="deliveryAddress"
                            data-field="deliveryAddress"
                            type="text"
                            required
                            autoComplete="street-address"
                            value={values.deliveryAddress}
                            onChange={(e) => updateField("deliveryAddress", e.target.value)}
                            placeholder="Receiving Bay, Street Address, Pin Code"
                            data-error={`${uid}-delivery-addr-err`}
                            data-server-invalid={fieldErrors.deliveryAddress ? "true" : undefined}
                            className="cartex-field-control"
                          />
                          <div
                            id={`${uid}-delivery-addr-err`}
                            className="cartex-error-msg"
                            data-visible={fieldErrors.deliveryAddress ? "true" : undefined}
                          >
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              {fieldErrors.deliveryAddress || "Please enter the delivery address."}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="cartex-field-group">
                            <label
                              htmlFor={`${uid}-delivery-contact-name`}
                              className="mb-1 block text-xs font-semibold text-[#0F2942]"
                            >
                              Delivery Contact Person <span aria-hidden="true">*</span>
                            </label>
                            <input
                              id={`${uid}-delivery-contact-name`}
                              name="deliveryContactName"
                              data-field="deliveryContactName"
                              type="text"
                              required
                              value={values.deliveryContactName}
                              onChange={(e) => updateField("deliveryContactName", e.target.value)}
                              placeholder="Receiving Manager"
                              data-error={`${uid}-delivery-cname-err`}
                              data-server-invalid={
                                fieldErrors.deliveryContactName ? "true" : undefined
                              }
                              className="cartex-field-control"
                            />
                            <div
                              id={`${uid}-delivery-cname-err`}
                              className="cartex-error-msg"
                              data-visible={fieldErrors.deliveryContactName ? "true" : undefined}
                            >
                              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>
                                {fieldErrors.deliveryContactName || "Enter delivery contact name."}
                              </span>
                            </div>
                          </div>

                          <div className="cartex-field-group">
                            <label
                              htmlFor={`${uid}-delivery-contact-phone`}
                              className="mb-1 block text-xs font-semibold text-[#0F2942]"
                            >
                              Delivery Contact Phone <span aria-hidden="true">*</span>
                            </label>
                            <input
                              id={`${uid}-delivery-contact-phone`}
                              name="deliveryContactPhone"
                              data-field="deliveryContactPhone"
                              type="tel"
                              inputMode="tel"
                              required
                              value={values.deliveryContactPhone}
                              onChange={(e) => updateField("deliveryContactPhone", e.target.value)}
                              placeholder="+91 98XXXXXXXX"
                              data-error={`${uid}-delivery-cphone-err`}
                              data-server-invalid={
                                fieldErrors.deliveryContactPhone ? "true" : undefined
                              }
                              className="cartex-field-control"
                            />
                            <div
                              id={`${uid}-delivery-cphone-err`}
                              className="cartex-error-msg"
                              data-visible={fieldErrors.deliveryContactPhone ? "true" : undefined}
                            >
                              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>
                                {fieldErrors.deliveryContactPhone || "Enter valid delivery number."}
                              </span>
                            </div>
                          </div>
                        </div>
                      </fieldset>
                    </div>

                    {/* Shipment Information */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="cartex-field-group">
                        <label
                          htmlFor={`${uid}-cargo-cat`}
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          Goods Category <span aria-hidden="true">*</span>
                        </label>
                        <select
                          id={`${uid}-cargo-cat`}
                          name="cargoCategory"
                          data-field="cargoCategory"
                          required
                          value={values.cargoCategory}
                          onChange={(e) => updateField("cargoCategory", e.target.value)}
                          data-error={`${uid}-cargo-cat-err`}
                          className="cartex-field-control"
                        >
                          {CARGO_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <div id={`${uid}-cargo-cat-err`} className="cartex-error-msg">
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Please choose a cargo category.</span>
                        </div>
                      </div>

                      <div className="cartex-field-group">
                        <label
                          htmlFor={`${uid}-weight`}
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          Weight (kg) <span aria-hidden="true">*</span>
                        </label>
                        <input
                          id={`${uid}-weight`}
                          name="weightKg"
                          data-field="weightKg"
                          type="text"
                          inputMode="decimal"
                          required
                          value={values.weightKg}
                          onChange={(e) => updateField("weightKg", e.target.value)}
                          placeholder="e.g., 2500"
                          data-error={`${uid}-weight-err`}
                          data-server-invalid={fieldErrors.weightKg ? "true" : undefined}
                          className="cartex-field-control"
                        />
                        <div
                          id={`${uid}-weight-err`}
                          className="cartex-error-msg"
                          data-visible={fieldErrors.weightKg ? "true" : undefined}
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{fieldErrors.weightKg || "Enter valid weight in kg."}</span>
                        </div>
                      </div>

                      <div className="cartex-field-group">
                        <label
                          htmlFor={`${uid}-packages`}
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          Number of Packages <span aria-hidden="true">*</span>
                        </label>
                        <input
                          id={`${uid}-packages`}
                          name="packageCount"
                          data-field="packageCount"
                          type="text"
                          inputMode="numeric"
                          required
                          value={values.packageCount}
                          onChange={(e) => updateField("packageCount", e.target.value)}
                          placeholder="e.g., 12"
                          data-error={`${uid}-pkg-err`}
                          data-server-invalid={fieldErrors.packageCount ? "true" : undefined}
                          className="cartex-field-control"
                        />
                        <div
                          id={`${uid}-pkg-err`}
                          className="cartex-error-msg"
                          data-visible={fieldErrors.packageCount ? "true" : undefined}
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{fieldErrors.packageCount || "Enter at least 1 package."}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="cartex-field-group">
                        <label
                          htmlFor={`${uid}-cargo-details`}
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          Goods Description <span aria-hidden="true">*</span>
                        </label>
                        <textarea
                          id={`${uid}-cargo-details`}
                          name="cargoDetails"
                          data-field="cargoDetails"
                          required
                          rows={2}
                          value={values.cargoDetails}
                          onChange={(e) => updateField("cargoDetails", e.target.value)}
                          placeholder="Describe commodity, dimensions, and packaging"
                          data-error={`${uid}-cargo-err`}
                          data-server-invalid={fieldErrors.cargoDetails ? "true" : undefined}
                          className="cartex-field-control"
                        />
                        <div
                          id={`${uid}-cargo-err`}
                          className="cartex-error-msg"
                          data-visible={fieldErrors.cargoDetails ? "true" : undefined}
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {fieldErrors.cargoDetails || "Please describe your shipment goods."}
                          </span>
                        </div>
                      </div>

                      <div className="cartex-field-group">
                        <label
                          htmlFor={`${uid}-special-instr`}
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          Additional Instructions (Optional)
                        </label>
                        <textarea
                          id={`${uid}-special-instr`}
                          name="specialInstructions"
                          rows={2}
                          value={values.specialInstructions}
                          onChange={(e) => updateField("specialInstructions", e.target.value)}
                          placeholder="e.g., Forklift dock required, fragile cargo handling"
                          className="cartex-field-control"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => handlePrevStep(1)}
                        className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-[#0F2942]/20 bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#0F2942] transition-colors hover:bg-[#F4F6F8]"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNextStep(3)}
                        className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#C87D28] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B36C1D]"
                      >
                        <span>Next: Customer & Review</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3: Customer Information, Notes & Review */}
                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    <div className="rounded-lg bg-[#F4F6F8] p-4">
                      <h3
                        ref={stepHeadingRef}
                        tabIndex={-1}
                        className="font-heading text-sm font-bold text-[#0F2942] focus:outline-none"
                      >
                        Step 3: Booking Contact & Final Review
                      </h3>
                      <dl className="mt-2.5 grid grid-cols-1 gap-2 text-xs text-[#0F2942]/85 sm:grid-cols-3">
                        <div>
                          <dt className="font-semibold text-[#0F2942]">Route</dt>
                          <dd>
                            {values.pickupCity} → {values.deliveryCity}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[#0F2942]">Service & Pickup Date</dt>
                          <dd>
                            {values.shipmentType ? SHIPMENT_TYPE_LABELS[values.shipmentType] : ""} ·{" "}
                            {values.pickupDate}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[#0F2942]">Load Profile</dt>
                          <dd>
                            {values.weightKg} kg · {values.packageCount} pkg(s) ·{" "}
                            {values.cargoCategory}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <input
                        id={`${uid}-same-pickup`}
                        type="checkbox"
                        checked={pickupSameAsCustomer}
                        onChange={(e) => handleToggleSameAsCustomer(e.target.checked)}
                        className="h-4 w-4 accent-[#C87D28]"
                      />
                      <label
                        htmlFor={`${uid}-same-pickup`}
                        className="text-xs font-semibold text-[#0F2942]/80"
                      >
                        Sync my customer name & phone with the pickup contact person
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="cartex-field-group">
                        <label
                          htmlFor={`${uid}-cust-name`}
                          className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          <User className="h-3.5 w-3.5 text-[#C87D28]" aria-hidden="true" />
                          <span>
                            Customer Full Name <span aria-hidden="true">*</span>
                          </span>
                        </label>
                        <input
                          id={`${uid}-cust-name`}
                          name="customerName"
                          data-field="customerName"
                          type="text"
                          required
                          autoComplete="name"
                          value={values.customerName}
                          onChange={(e) => updateField("customerName", e.target.value)}
                          placeholder="Full Name"
                          data-error={`${uid}-cust-name-err`}
                          data-server-invalid={fieldErrors.customerName ? "true" : undefined}
                          className="cartex-field-control"
                        />
                        <div
                          id={`${uid}-cust-name-err`}
                          className="cartex-error-msg"
                          data-visible={fieldErrors.customerName ? "true" : undefined}
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {fieldErrors.customerName || "Please enter your full name."}
                          </span>
                        </div>
                      </div>

                      <div className="cartex-field-group">
                        <label
                          htmlFor={`${uid}-company`}
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          Company / Business Name (Optional)
                        </label>
                        <input
                          id={`${uid}-company`}
                          name="companyName"
                          data-field="companyName"
                          type="text"
                          autoComplete="organization"
                          value={values.companyName}
                          onChange={(e) => updateField("companyName", e.target.value)}
                          placeholder="Company or Enterprise Name"
                          className="cartex-field-control"
                        />
                      </div>

                      <div className="cartex-field-group">
                        <label
                          htmlFor={`${uid}-phone`}
                          className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5 text-[#C87D28]" aria-hidden="true" />
                            <span>
                              Customer Phone Number <span aria-hidden="true">*</span>
                            </span>
                          </span>
                        </label>
                        <span
                          id={`${uid}-phone-hint`}
                          className="mb-1.5 block text-xs text-[#0F2942]/65"
                        >
                          10 to 15 digit mobile or office number
                        </span>
                        <input
                          id={`${uid}-phone`}
                          name="contactPhone"
                          data-field="contactPhone"
                          type="tel"
                          inputMode="tel"
                          required
                          autoComplete="tel"
                          value={values.contactPhone}
                          onChange={(e) => updateField("contactPhone", e.target.value)}
                          placeholder="+91 98XXXXXXXX"
                          aria-describedby={`${uid}-phone-hint`}
                          data-error={`${uid}-phone-err`}
                          data-server-invalid={fieldErrors.contactPhone ? "true" : undefined}
                          className="cartex-field-control"
                        />
                        <div
                          id={`${uid}-phone-err`}
                          className="cartex-error-msg"
                          data-visible={fieldErrors.contactPhone ? "true" : undefined}
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {fieldErrors.contactPhone || "Please enter a valid phone number."}
                          </span>
                        </div>
                      </div>

                      <div className="cartex-field-group">
                        <label
                          htmlFor={`${uid}-email`}
                          className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                        >
                          Customer Email Address <span aria-hidden="true">*</span>
                        </label>
                        <span
                          id={`${uid}-email-hint`}
                          className="mb-1.5 block text-xs text-[#0F2942]/65"
                        >
                          Format: name@company.com
                        </span>
                        <input
                          id={`${uid}-email`}
                          name="contactEmail"
                          data-field="contactEmail"
                          type="email"
                          inputMode="email"
                          required
                          autoComplete="email"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          value={values.contactEmail}
                          onChange={(e) => updateField("contactEmail", e.target.value)}
                          placeholder="dispatch@company.com"
                          aria-describedby={`${uid}-email-hint`}
                          data-error={`${uid}-email-err`}
                          data-server-invalid={fieldErrors.contactEmail ? "true" : undefined}
                          className="cartex-field-control"
                        />
                        <div
                          id={`${uid}-email-err`}
                          className="cartex-error-msg"
                          data-visible={fieldErrors.contactEmail ? "true" : undefined}
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {fieldErrors.contactEmail ||
                              "Enter an email address in the format name@company.com."}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="cartex-field-group">
                      <label
                        htmlFor={`${uid}-booking-notes`}
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                      >
                        Additional Booking Notes (Optional)
                      </label>
                      <input
                        id={`${uid}-booking-notes`}
                        name="bookingNotes"
                        type="text"
                        value={values.bookingNotes}
                        onChange={(e) => updateField("bookingNotes", e.target.value)}
                        placeholder="Preferred gate window, billing reference, or PO number"
                        className="cartex-field-control"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => handlePrevStep(2)}
                        disabled={isSubmitting}
                        className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-[#0F2942]/20 bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#0F2942] transition-colors hover:bg-[#F4F6F8] disabled:opacity-60"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#C87D28] px-7 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#B36C1D] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-75"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>Confirming Booking...</span>
                          </>
                        ) : (
                          <>
                            <span>Book Now</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
