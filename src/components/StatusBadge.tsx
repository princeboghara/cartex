import { Check, Clock, Package, Truck, XCircle } from "lucide-react";
import {
  normalizeStageCode,
  STATUS_LABELS,
  type BookingStatusCode,
} from "@/config/company";

interface StatusBadgeProps {
  status: BookingStatusCode;
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const normalized = normalizeStageCode(status);
  const label = STATUS_LABELS[normalized] ?? status;

  const sizeClasses =
    size === "md" ? "px-3.5 py-2 text-xs sm:text-sm" : "px-2.5 py-1 text-xs";

  if (normalized === "CANCELLED") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border border-[#b91c1c]/35 bg-[#fef2f2] font-semibold text-[#b91c1c] ${sizeClasses}`}
      >
        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  if (normalized === "DELIVERED") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border border-[#0F2942] bg-[#0F2942] font-semibold text-white ${sizeClasses}`}
      >
        <Check className="h-3.5 w-3.5 shrink-0 text-[#C87D28]" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  if (normalized === "OUT_FOR_DELIVERY") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md bg-[#C87D28] font-semibold text-white ${sizeClasses}`}
      >
        <Truck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  if (normalized === "IN_TRANSIT" || normalized === "REACHED_DESTINATION_HUB") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md bg-[#0F2942] font-semibold text-white ${sizeClasses}`}
      >
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#C87D28]" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  if (normalized === "PICKUP_SCHEDULED" || normalized === "CARGO_PICKED_UP") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border border-[#0F2942]/20 bg-[#F4F6F8] font-semibold text-[#0F2942] ${sizeClasses}`}
      >
        <Package className="h-3.5 w-3.5 shrink-0 text-[#C87D28]" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  // BOOKING_CONFIRMED default
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border border-[#C87D28]/45 bg-[#F4F6F8] font-semibold text-[#0F2942] ${sizeClasses}`}
    >
      <Clock className="h-3.5 w-3.5 shrink-0 text-[#C87D28]" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
