import { z } from "zod";
import {
  getAllowedNextStatuses,
  type BookingStatusCode,
  type ShipmentTypeCode,
} from "@/config/company";

export const SHIPMENT_TYPES: [ShipmentTypeCode, ...ShipmentTypeCode[]] = [
  "FTL",
  "PTL",
  "EXPRESS",
  "BUSINESS_LOGISTICS",
  "NATIONWIDE_CARGO",
];

export const BOOKING_STATUS_CODES: [BookingStatusCode, ...BookingStatusCode[]] = [
  "BOOKING_CONFIRMED",
  "BOOKING_RECEIVED",
  "PICKUP_SCHEDULED",
  "CARGO_PICKED_UP",
  "IN_TRANSIT",
  "REACHED_DESTINATION_HUB",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

function phoneSchema(fieldLabel: string) {
  return z
    .string()
    .trim()
    .refine(
      (val) => {
        const digits = normalizePhoneDigits(val);
        return digits.length >= 10 && digits.length <= 15;
      },
      { message: `Please enter a valid 10 to 15 digit ${fieldLabel}.` }
    );
}

export const bookingCreateSchema = z.object({
  idempotencyKey: z
    .string()
    .trim()
    .max(80)
    .optional(),
  pickupCity: z
    .string()
    .trim()
    .min(2, "Please select or enter a pickup city.")
    .max(120, "Pickup city must be 120 characters or fewer."),
  pickupAddress: z
    .string()
    .trim()
    .min(5, "Please enter the pickup street address or facility details.")
    .max(300, "Pickup address must be 300 characters or fewer."),
  pickupContactName: z
    .string()
    .trim()
    .min(2, "Please enter the pickup contact person's name.")
    .max(120, "Pickup contact name must be 120 characters or fewer."),
  pickupContactPhone: phoneSchema("pickup contact number"),
  deliveryCity: z
    .string()
    .trim()
    .min(2, "Please select or enter a delivery city.")
    .max(120, "Delivery city must be 120 characters or fewer."),
  deliveryAddress: z
    .string()
    .trim()
    .min(5, "Please enter the delivery street address or facility details.")
    .max(300, "Delivery address must be 300 characters or fewer."),
  deliveryContactName: z
    .string()
    .trim()
    .min(2, "Please enter the delivery contact person's name.")
    .max(120, "Delivery contact name must be 120 characters or fewer."),
  deliveryContactPhone: phoneSchema("delivery contact number"),
  shipmentType: z.enum(SHIPMENT_TYPES, {
    error: "Please select a valid shipment type.",
  }),
  pickupDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid pickup date (YYYY-MM-DD).")
    .refine((val) => val >= getTodayIsoDate(), {
      message: "Pickup date cannot be in the past.",
    }),
  cargoCategory: z
    .string()
    .trim()
    .min(2, "Please select a cargo category.")
    .max(100, "Cargo category must be 100 characters or fewer."),
  cargoDetails: z
    .string()
    .trim()
    .min(4, "Please provide brief details about the goods being shipped.")
    .max(500, "Goods description must be 500 characters or fewer."),
  weightKg: z.coerce
    .number({ error: "Please enter an estimated shipment weight in kg." })
    .finite("Please enter a valid weight.")
    .min(1, "Estimated weight must be at least 1 kg.")
    .max(100000, "Estimated weight cannot exceed 100,000 kg per booking."),
  packageCount: z.coerce
    .number({ error: "Please enter the number of packages or pallets." })
    .int("Package count must be a whole number.")
    .min(1, "Package count must be at least 1.")
    .max(10000, "Package count cannot exceed 10,000."),
  specialInstructions: z
    .string()
    .trim()
    .max(400, "Additional instructions must be 400 characters or fewer.")
    .optional()
    .default(""),
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter the customer's full name.")
    .max(120, "Customer name must be 120 characters or fewer."),
  companyName: z
    .string()
    .trim()
    .max(140, "Company name must be 140 characters or fewer.")
    .optional()
    .default(""),
  contactPhone: phoneSchema("customer phone number"),
  contactEmail: z
    .string()
    .trim()
    .email("Please enter a valid email address (e.g., name@company.com).")
    .max(160, "Email address is too long."),
  bookingNotes: z
    .string()
    .trim()
    .max(400, "Booking notes must be 400 characters or fewer.")
    .optional()
    .default(""),
});

export type BookingCreateInput = z.infer<typeof bookingCreateSchema>;

export const adminBookingEditSchema = z.object({
  pickupAddress: z
    .string()
    .trim()
    .min(5, "Pickup address must be at least 5 characters.")
    .max(300),
  pickupContactName: z.string().trim().min(2).max(120),
  pickupContactPhone: phoneSchema("pickup contact number"),
  deliveryAddress: z
    .string()
    .trim()
    .min(5, "Delivery address must be at least 5 characters.")
    .max(300),
  deliveryContactName: z.string().trim().min(2).max(120),
  deliveryContactPhone: phoneSchema("delivery contact number"),
  pickupDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid pickup date."),
  cargoDetails: z.string().trim().min(4).max(500),
  specialInstructions: z.string().trim().max(400).optional().default(""),
  bookingNotes: z.string().trim().max(400).optional().default(""),
  editReason: z
    .string()
    .trim()
    .min(3, "Please state the reason for modifying this booking.")
    .max(300),
});

export type AdminBookingEditInput = z.infer<typeof adminBookingEditSchema>;

export const contactCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name must be 120 characters or fewer."),
  company: z
    .string()
    .trim()
    .max(140, "Company name must be 140 characters or fewer.")
    .optional()
    .default(""),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(160, "Email address is too long."),
  phone: phoneSchema("contact number"),
  subject: z
    .string()
    .trim()
    .min(3, "Please enter a brief subject for your inquiry.")
    .max(160, "Subject must be 160 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(10, "Please include at least 10 characters describing how CARTEX can assist you.")
    .max(2000, "Message must be 2,000 characters or fewer."),
});

export type ContactCreateInput = z.infer<typeof contactCreateSchema>;

export const adminStatusUpdateSchema = z.object({
  status: z.enum(BOOKING_STATUS_CODES, {
    error: "Please select a valid booking status.",
  }),
  location: z
    .string()
    .trim()
    .min(2, "Please specify the current hub or checkpoint location.")
    .max(140, "Location must be 140 characters or fewer."),
  notes: z
    .string()
    .trim()
    .min(2, "Please enter an operational note for this milestone update.")
    .max(500, "Notes must be 500 characters or fewer."),
});

export const adminInquiryUpdateSchema = z.object({
  status: z.enum(["NEW", "IN_REVIEW", "RESOLVED"]),
});

export function isValidStatusTransition(
  current: BookingStatusCode,
  next: BookingStatusCode
): boolean {
  const allowed = getAllowedNextStatuses(current);
  const normalizedNext = next === "BOOKING_RECEIVED" ? "BOOKING_CONFIRMED" : next;
  return allowed.includes(normalizedNext);
}

export function maskPhoneForPublicTracking(phone: string): string {
  const digits = normalizePhoneDigits(phone);
  if (digits.length < 4) return "••••";
  return `${"•".repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

export function extractFieldErrors(error: z.ZodError): Record<string, string> {
  const flattened = z.flattenError(error);
  const out: Record<string, string> = {};
  for (const [key, messages] of Object.entries(flattened.fieldErrors)) {
    if (Array.isArray(messages) && messages.length > 0 && messages[0]) {
      out[key] = messages[0];
    }
  }
  return out;
}
