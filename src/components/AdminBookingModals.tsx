"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { AlertCircle, Clock, ExternalLink, Loader2, X, XCircle } from "lucide-react";
import {
  getAllowedNextStatuses,
  SHIPMENT_TYPE_LABELS,
  STATUS_LABELS,
  type BookingStatusCode,
} from "@/config/company";
import { StatusBadge } from "@/components/StatusBadge";
import type { BookingWithEvents } from "@/lib/db";

interface AdminBookingDialogProps {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  booking: BookingWithEvents | null;
  initialMode: "view" | "status" | "edit";
  onClose: () => void;
  onSuccess: (message: string, updatedBooking: BookingWithEvents) => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface BookingDialogBodyProps {
  booking: BookingWithEvents;
  initialMode: "view" | "status" | "edit";
  onClose: () => void;
  onSuccess: (message: string, updatedBooking: BookingWithEvents) => void;
}

function BookingDialogBody({
  booking,
  initialMode,
  onClose,
  onSuccess,
}: BookingDialogBodyProps) {
  const uid = useId();
  const [mode, setMode] = useState<"view" | "status" | "edit">(initialMode);

  const allowedNext = getAllowedNextStatuses(booking.currentStatus);
  const nonCancelTargets = allowedNext.filter((s) => s !== "CANCELLED");
  const defaultTarget =
    nonCancelTargets.length > 1
      ? nonCancelTargets[1]
      : nonCancelTargets[0] ?? booking.currentStatus;

  const [nextStatus, setNextStatus] = useState<BookingStatusCode>(defaultTarget);
  const [checkpointLocation, setCheckpointLocation] = useState<string>(
    defaultTarget === "REACHED_DESTINATION_HUB" ||
      defaultTarget === "OUT_FOR_DELIVERY" ||
      defaultTarget === "DELIVERED"
      ? booking.deliveryCity
      : booking.pickupCity
  );
  const [checkpointNotes, setCheckpointNotes] = useState("");

  const [editValues, setEditValues] = useState({
    pickupAddress: booking.pickupAddress,
    pickupContactName: booking.pickupContactName,
    pickupContactPhone: booking.pickupContactPhone,
    deliveryAddress: booking.deliveryAddress,
    deliveryContactName: booking.deliveryContactName,
    deliveryContactPhone: booking.deliveryContactPhone,
    pickupDate: booking.pickupDate,
    cargoDetails: booking.cargoDetails,
    specialInstructions: booking.specialInstructions,
    bookingNotes: booking.bookingNotes,
    editReason: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const isTerminal =
    booking.currentStatus === "DELIVERED" || booking.currentStatus === "CANCELLED";

  const handleStatusSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (checkpointLocation.trim().length < 2) {
      setErrorMsg("Please specify the hub or checkpoint location.");
      return;
    }
    if (checkpointNotes.trim().length < 2) {
      setErrorMsg("Please enter an operational update note.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch(
        `/api/admin/bookings/${encodeURIComponent(booking.referenceNo)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: nextStatus,
            location: checkpointLocation.trim(),
            notes: checkpointNotes.trim(),
          }),
        }
      );
      const data = (await res.json()) as {
        error?: string;
        booking?: BookingWithEvents;
      };
      if (!res.ok || !data.booking) {
        setErrorMsg(data.error || "Unable to update shipment status.");
        return;
      }
      onSuccess(
        `Updated ${data.booking.referenceNo} to "${STATUS_LABELS[data.booking.currentStatus]}".`,
        data.booking
      );
    } catch {
      setErrorMsg("Network error updating booking status.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (editValues.editReason.trim().length < 3) {
      setErrorMsg("Please provide a brief audit reason for editing booking details.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch(
        `/api/admin/bookings/${encodeURIComponent(booking.referenceNo)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editValues),
        }
      );
      const data = (await res.json()) as {
        error?: string;
        booking?: BookingWithEvents;
      };
      if (!res.ok || !data.booking) {
        setErrorMsg(data.error || "Unable to save booking edits.");
        return;
      }
      onSuccess(`Updated booking details for ${data.booking.referenceNo}.`, data.booking);
    } catch {
      setErrorMsg("Network error updating booking details.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = () => {
    if (isTerminal) return;
    setNextStatus("CANCELLED");
    setCheckpointLocation(booking.pickupCity);
    setCheckpointNotes("Booking cancelled by operations desk.");
    setMode("status");
  };

  return (
    <div className="p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0F2942]/10 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="admin-booking-dlg-title"
              className="font-heading text-xl font-extrabold text-[#0F2942]"
            >
              {booking.referenceNo}
            </h2>
            <StatusBadge status={booking.currentStatus} />
          </div>
          <p className="mt-1 text-xs text-[#0F2942]/75">
            {booking.pickupCity} → {booking.deliveryCity} ·{" "}
            {SHIPMENT_TYPE_LABELS[booking.shipmentType]}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/track?ref=${encodeURIComponent(booking.referenceNo)}`}
            target="_blank"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#0F2942]/15 px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F4F6F8]"
          >
            <span>Public Track</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#0F2942]/15 text-[#0F2942] hover:bg-[#F4F6F8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#0F2942]/10 pb-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "view" as const, label: "Details & History" },
            { id: "status" as const, label: "Update Status" },
            { id: "edit" as const, label: "Edit Details" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setErrorMsg("");
                setMode(tab.id);
              }}
              className={`min-h-10 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === tab.id
                  ? "bg-[#0F2942] text-white"
                  : "bg-[#F4F6F8] text-[#0F2942] hover:bg-[#0F2942]/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {!isTerminal && (
          <button
            type="button"
            onClick={handleCancelBooking}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#b91c1c]/30 bg-[#fef2f2] px-3 py-1.5 text-xs font-semibold text-[#b91c1c] hover:bg-[#fee2e2]"
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cancel Booking</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-[#b91c1c]/30 bg-[#fef2f2] px-3.5 py-2.5 text-xs font-semibold text-[#b91c1c]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {mode === "view" && (
        <div className="mt-5 space-y-5">
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-[#F4F6F8] p-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-[#0F2942]/65">
                Pickup Information
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#0F2942]">{booking.pickupCity}</dd>
              <dd className="mt-0.5 text-xs text-[#0F2942]/80">{booking.pickupAddress}</dd>
              <dd className="mt-1.5 text-xs font-medium text-[#0F2942]">
                {booking.pickupContactName} · {booking.pickupContactPhone}
              </dd>
            </div>

            <div className="rounded-lg bg-[#F4F6F8] p-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-[#0F2942]/65">
                Delivery Information
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#0F2942]">{booking.deliveryCity}</dd>
              <dd className="mt-0.5 text-xs text-[#0F2942]/80">{booking.deliveryAddress}</dd>
              <dd className="mt-1.5 text-xs font-medium text-[#0F2942]">
                {booking.deliveryContactName} · {booking.deliveryContactPhone}
              </dd>
            </div>

            <div className="rounded-lg bg-[#F4F6F8] p-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-[#0F2942]/65">
                Shipment Details
              </dt>
              <dd className="mt-1 text-xs font-semibold text-[#0F2942]">
                Pickup Date: {booking.pickupDate} · {booking.cargoCategory}
              </dd>
              <dd className="mt-0.5 text-xs text-[#0F2942]/80">
                {booking.weightKg} kg · {booking.packageCount} pkg(s)
              </dd>
              <dd className="mt-1 text-xs text-[#0F2942]/80">{booking.cargoDetails}</dd>
              {booking.specialInstructions && (
                <dd className="mt-1 text-xs text-[#0F2942]/75">
                  Instructions: {booking.specialInstructions}
                </dd>
              )}
            </div>

            <div className="rounded-lg bg-[#F4F6F8] p-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-[#0F2942]/65">
                Customer Details
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#0F2942]">{booking.customerName}</dd>
              {booking.companyName && (
                <dd className="mt-0.5 text-xs text-[#0F2942]/80">{booking.companyName}</dd>
              )}
              <dd className="mt-1 text-xs text-[#0F2942]/80">
                {booking.contactPhone} · {booking.contactEmail}
              </dd>
              {booking.bookingNotes && (
                <dd className="mt-1 text-xs text-[#0F2942]/75">
                  Notes: {booking.bookingNotes}
                </dd>
              )}
            </div>
          </dl>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wide text-[#0F2942]">
              Tracking & Status History ({booking.events.length})
            </h3>
            <ol className="mt-3 space-y-2.5">
              {[...booking.events].reverse().map((evt, idx) => (
                <li
                  key={evt.id}
                  className="flex items-start gap-3 rounded-lg border border-[#0F2942]/10 bg-[#F4F6F8] p-3.5"
                >
                  <Clock
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      idx === 0 ? "text-[#C87D28]" : "text-[#0F2942]/70"
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#0F2942]">
                        {STATUS_LABELS[evt.status]} — {evt.location}
                      </p>
                      <time className="text-[11px] text-[#0F2942]/65">
                        {formatDateTime(evt.createdAt)}
                      </time>
                    </div>
                    <p className="mt-1 text-xs text-[#0F2942]/80">{evt.notes}</p>
                    <p className="mt-0.5 text-[11px] text-[#0F2942]/60">
                      Updated by: {evt.updatedBy}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {mode === "status" && (
        <div className="mt-5">
          {isTerminal ? (
            <div className="rounded-lg border border-[#0F2942]/12 bg-[#F4F6F8] p-5 text-sm text-[#0F2942]">
              <p className="font-bold">
                This shipment is in a final state ({STATUS_LABELS[booking.currentStatus]}).
              </p>
              <p className="mt-1 text-xs text-[#0F2942]/75">
                Terminal status shipments preserve immutable audit history and cannot transition
                to earlier stages.
              </p>
            </div>
          ) : (
            <form onSubmit={handleStatusSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor={`${uid}-next-status`}
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                >
                  Select Target Status (Valid Transitions Only)
                </label>
                <select
                  id={`${uid}-next-status`}
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as BookingStatusCode)}
                  className="cartex-field-control"
                >
                  {allowedNext.map((code) => (
                    <option key={code} value={code}>
                      {STATUS_LABELS[code]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor={`${uid}-hub-loc`}
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                >
                  Checkpoint / Hub Location
                </label>
                <input
                  id={`${uid}-hub-loc`}
                  type="text"
                  required
                  value={checkpointLocation}
                  onChange={(e) => setCheckpointLocation(e.target.value)}
                  placeholder="e.g., Pune Regional Transit Hub"
                  className="cartex-field-control"
                />
              </div>

              <div>
                <label
                  htmlFor={`${uid}-notes`}
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
                >
                  Tracking Event Description / Notes
                </label>
                <textarea
                  id={`${uid}-notes`}
                  rows={3}
                  required
                  value={checkpointNotes}
                  onChange={(e) => setCheckpointNotes(e.target.value)}
                  placeholder="Enter operational notes recorded on customer tracking timeline..."
                  className="cartex-field-control"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-11 items-center rounded-lg border border-[#0F2942]/20 px-4 py-2 text-sm font-semibold text-[#0F2942] hover:bg-[#F4F6F8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#C87D28] px-5 py-2 text-sm font-semibold text-white hover:bg-[#B36C1D] disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Record Status Update</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {mode === "edit" && (
        <div className="mt-5">
          {isTerminal ? (
            <div className="rounded-lg border border-[#0F2942]/12 bg-[#F4F6F8] p-5 text-sm text-[#0F2942]">
              Cannot modify details after a shipment reaches{" "}
              <strong>{STATUS_LABELS[booking.currentStatus]}</strong>.
            </div>
          ) : (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${uid}-edit-paddr`}
                    className="mb-1 block text-xs font-semibold text-[#0F2942]"
                  >
                    Pickup Address
                  </label>
                  <input
                    id={`${uid}-edit-paddr`}
                    type="text"
                    required
                    value={editValues.pickupAddress}
                    onChange={(e) =>
                      setEditValues((p) => ({ ...p, pickupAddress: e.target.value }))
                    }
                    className="cartex-field-control"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${uid}-edit-daddr`}
                    className="mb-1 block text-xs font-semibold text-[#0F2942]"
                  >
                    Delivery Address
                  </label>
                  <input
                    id={`${uid}-edit-daddr`}
                    type="text"
                    required
                    value={editValues.deliveryAddress}
                    onChange={(e) =>
                      setEditValues((p) => ({ ...p, deliveryAddress: e.target.value }))
                    }
                    className="cartex-field-control"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${uid}-edit-pcname`}
                    className="mb-1 block text-xs font-semibold text-[#0F2942]"
                  >
                    Pickup Contact Person
                  </label>
                  <input
                    id={`${uid}-edit-pcname`}
                    type="text"
                    required
                    value={editValues.pickupContactName}
                    onChange={(e) =>
                      setEditValues((p) => ({ ...p, pickupContactName: e.target.value }))
                    }
                    className="cartex-field-control"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${uid}-edit-pcphone`}
                    className="mb-1 block text-xs font-semibold text-[#0F2942]"
                  >
                    Pickup Contact Phone
                  </label>
                  <input
                    id={`${uid}-edit-pcphone`}
                    type="tel"
                    required
                    value={editValues.pickupContactPhone}
                    onChange={(e) =>
                      setEditValues((p) => ({ ...p, pickupContactPhone: e.target.value }))
                    }
                    className="cartex-field-control"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${uid}-edit-dcname`}
                    className="mb-1 block text-xs font-semibold text-[#0F2942]"
                  >
                    Delivery Contact Person
                  </label>
                  <input
                    id={`${uid}-edit-dcname`}
                    type="text"
                    required
                    value={editValues.deliveryContactName}
                    onChange={(e) =>
                      setEditValues((p) => ({ ...p, deliveryContactName: e.target.value }))
                    }
                    className="cartex-field-control"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${uid}-edit-dcphone`}
                    className="mb-1 block text-xs font-semibold text-[#0F2942]"
                  >
                    Delivery Contact Phone
                  </label>
                  <input
                    id={`${uid}-edit-dcphone`}
                    type="tel"
                    required
                    value={editValues.deliveryContactPhone}
                    onChange={(e) =>
                      setEditValues((p) => ({ ...p, deliveryContactPhone: e.target.value }))
                    }
                    className="cartex-field-control"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${uid}-edit-pdate`}
                    className="mb-1 block text-xs font-semibold text-[#0F2942]"
                  >
                    Pickup Date
                  </label>
                  <input
                    id={`${uid}-edit-pdate`}
                    type="date"
                    required
                    value={editValues.pickupDate}
                    onChange={(e) =>
                      setEditValues((p) => ({ ...p, pickupDate: e.target.value }))
                    }
                    className="cartex-field-control"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${uid}-edit-cargo`}
                    className="mb-1 block text-xs font-semibold text-[#0F2942]"
                  >
                    Goods Description
                  </label>
                  <input
                    id={`${uid}-edit-cargo`}
                    type="text"
                    required
                    value={editValues.cargoDetails}
                    onChange={(e) =>
                      setEditValues((p) => ({ ...p, cargoDetails: e.target.value }))
                    }
                    className="cartex-field-control"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${uid}-edit-reason`}
                  className="mb-1 block text-xs font-semibold text-[#0F2942]"
                >
                  Reason for Modification (Logged in Audit History) <span aria-hidden="true">*</span>
                </label>
                <input
                  id={`${uid}-edit-reason`}
                  type="text"
                  required
                  value={editValues.editReason}
                  onChange={(e) =>
                    setEditValues((p) => ({ ...p, editReason: e.target.value }))
                  }
                  placeholder="e.g., Customer updated receiving gate contact and schedule"
                  className="cartex-field-control"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-11 items-center rounded-lg border border-[#0F2942]/20 px-4 py-2 text-sm font-semibold text-[#0F2942] hover:bg-[#F4F6F8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#0F2942] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0F2942]/90 disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <span>Save Booking Changes</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

export function AdminBookingDialog({
  dialogRef,
  booking,
  initialMode,
  onClose,
  onSuccess,
}: AdminBookingDialogProps) {
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="admin-booking-dlg-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[90dvh] w-[min(94vw,46rem)] overflow-y-auto rounded-xl border border-[#0F2942]/15 bg-[#FFFFFF] p-0 shadow-2xl backdrop:bg-[#0F2942]/55"
    >
      {booking && (
        <BookingDialogBody
          key={`${booking.referenceNo}-${initialMode}-${booking.updatedAt}`}
          booking={booking}
          initialMode={initialMode}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </dialog>
  );
}
