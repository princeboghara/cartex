import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  normalizeStageCode,
  SHIPMENT_TYPE_LABELS,
  STATUS_LABELS,
  type BookingStatusCode,
  type ShipmentTypeCode,
} from "@/config/company";
import {
  isValidStatusTransition,
  type AdminBookingEditInput,
  type BookingCreateInput,
  type ContactCreateInput,
} from "@/lib/validation";

export interface TrackingEventRecord {
  id: number;
  bookingId: number;
  status: BookingStatusCode;
  location: string;
  notes: string;
  updatedBy: string;
  createdAt: string;
}

export interface BookingRecord {
  id: number;
  referenceNo: string;
  receiptToken: string;
  idempotencyKey: string | null;
  pickupCity: string;
  pickupAddress: string;
  pickupContactName: string;
  pickupContactPhone: string;
  deliveryCity: string;
  deliveryAddress: string;
  deliveryContactName: string;
  deliveryContactPhone: string;
  shipmentType: ShipmentTypeCode;
  pickupDate: string;
  cargoCategory: string;
  cargoDetails: string;
  weightKg: number;
  packageCount: number;
  specialInstructions: string;
  customerName: string;
  companyName: string;
  contactPhone: string;
  contactEmail: string;
  bookingNotes: string;
  currentStatus: BookingStatusCode;
  createdAt: string;
  updatedAt: string;
}

export interface BookingWithEvents extends BookingRecord {
  events: TrackingEventRecord[];
}

export interface ContactInquiryRecord {
  id: number;
  referenceNo: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: "NEW" | "IN_REVIEW" | "RESOLVED";
  createdAt: string;
}

export interface CustomerSummaryRecord {
  customerName: string;
  companyName: string;
  contactEmail: string;
  contactPhone: string;
  bookingCount: number;
  totalWeightKg: number;
  latestRoute: string;
  latestBookingRef: string;
  latestBookingAt: string;
}

export interface DashboardAnalytics {
  stats: {
    totalBookings: number;
    pendingDispatch: number;
    activeTransit: number;
    delivered: number;
    cancelled: number;
    openInquiries: number;
    totalWeightKg: number;
  };
  byStatus: { status: BookingStatusCode; label: string; count: number }[];
  byShipmentType: {
    shipmentType: ShipmentTypeCode;
    label: string;
    count: number;
    totalWeightKg: number;
  }[];
  recentTrend: { date: string; count: number }[];
  topCorridors: { route: string; count: number }[];
}

let dbInstance: DatabaseSync | null = null;

function getDbPath(): string {
  const configured = process.env.CARTEX_DB_PATH;
  if (configured) return configured;
  return path.join(process.cwd(), "data", "cartex.db");
}

function ensureColumn(db: DatabaseSync, table: string, column: string, definition: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dbPath = getDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_no TEXT UNIQUE NOT NULL,
      receipt_token TEXT NOT NULL,
      idempotency_key TEXT,
      pickup_city TEXT NOT NULL,
      pickup_address TEXT NOT NULL,
      pickup_contact_name TEXT NOT NULL DEFAULT '',
      pickup_contact_phone TEXT NOT NULL DEFAULT '',
      delivery_city TEXT NOT NULL,
      delivery_address TEXT NOT NULL,
      delivery_contact_name TEXT NOT NULL DEFAULT '',
      delivery_contact_phone TEXT NOT NULL DEFAULT '',
      shipment_type TEXT NOT NULL,
      pickup_date TEXT NOT NULL,
      cargo_category TEXT NOT NULL,
      cargo_details TEXT NOT NULL,
      weight_kg REAL NOT NULL,
      package_count INTEGER NOT NULL DEFAULT 1,
      special_instructions TEXT NOT NULL DEFAULT '',
      customer_name TEXT NOT NULL,
      company_name TEXT NOT NULL DEFAULT '',
      contact_phone TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      booking_notes TEXT NOT NULL DEFAULT '',
      current_status TEXT NOT NULL DEFAULT 'BOOKING_CONFIRMED',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_reference ON bookings(reference_no);
    CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(current_status);
    CREATE INDEX IF NOT EXISTS idx_bookings_type ON bookings(shipment_type);
    CREATE INDEX IF NOT EXISTS idx_bookings_pickup_date ON bookings(pickup_date);
    CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON bookings(created_at DESC);

    CREATE TABLE IF NOT EXISTS tracking_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      location TEXT NOT NULL,
      notes TEXT NOT NULL,
      updated_by TEXT NOT NULL DEFAULT 'System',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_tracking_events_booking ON tracking_events(booking_id, created_at ASC);

    CREATE TABLE IF NOT EXISTS contact_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_no TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      company TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'NEW',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_contact_inquiries_created ON contact_inquiries(created_at DESC);
  `);

  // Safe non-destructive migrations for earlier schema revisions
  ensureColumn(db, "bookings", "idempotency_key", "TEXT");
  ensureColumn(db, "bookings", "pickup_contact_name", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "bookings", "pickup_contact_phone", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "bookings", "delivery_contact_name", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "bookings", "delivery_contact_phone", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "bookings", "special_instructions", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "bookings", "booking_notes", "TEXT NOT NULL DEFAULT ''");

  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_bookings_idempotency
    ON bookings(idempotency_key)
    WHERE idempotency_key IS NOT NULL;
  `);

  dbInstance = db;
  return db;
}

const REFERENCE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function generateCode(length: number): string {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += REFERENCE_ALPHABET[bytes[i] % REFERENCE_ALPHABET.length];
  }
  return out;
}

function formatDateSegment(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yy}${mm}${dd}`;
}

function generateUniqueReference(prefix: "CTX" | "INQ", table: "bookings" | "contact_inquiries"): string {
  const db = getDb();
  const datePart = formatDateSegment();
  const checkStmt = db.prepare(`SELECT 1 FROM ${table} WHERE reference_no = ?`);
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidate = `${prefix}-${datePart}-${generateCode(5)}`;
    const existing = checkStmt.get(candidate);
    if (!existing) return candidate;
  }
  return `${prefix}-${datePart}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

function mapBookingRow(row: Record<string, unknown>): BookingRecord {
  const rawStatus = String(row.current_status) as BookingStatusCode;
  return {
    id: Number(row.id),
    referenceNo: String(row.reference_no),
    receiptToken: String(row.receipt_token),
    idempotencyKey: row.idempotency_key ? String(row.idempotency_key) : null,
    pickupCity: String(row.pickup_city),
    pickupAddress: String(row.pickup_address),
    pickupContactName: String(row.pickup_contact_name || row.customer_name || ""),
    pickupContactPhone: String(row.pickup_contact_phone || row.contact_phone || ""),
    deliveryCity: String(row.delivery_city),
    deliveryAddress: String(row.delivery_address),
    deliveryContactName: String(row.delivery_contact_name || ""),
    deliveryContactPhone: String(row.delivery_contact_phone || ""),
    shipmentType: String(row.shipment_type) as ShipmentTypeCode,
    pickupDate: String(row.pickup_date),
    cargoCategory: String(row.cargo_category),
    cargoDetails: String(row.cargo_details),
    weightKg: Number(row.weight_kg),
    packageCount: Number(row.package_count),
    specialInstructions: String(row.special_instructions ?? ""),
    customerName: String(row.customer_name),
    companyName: String(row.company_name ?? ""),
    contactPhone: String(row.contact_phone),
    contactEmail: String(row.contact_email),
    bookingNotes: String(row.booking_notes ?? ""),
    currentStatus: normalizeStageCode(rawStatus),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapEventRow(row: Record<string, unknown>): TrackingEventRecord {
  return {
    id: Number(row.id),
    bookingId: Number(row.booking_id),
    status: normalizeStageCode(String(row.status) as BookingStatusCode),
    location: String(row.location),
    notes: String(row.notes),
    updatedBy: String(row.updated_by),
    createdAt: String(row.created_at),
  };
}

function mapInquiryRow(row: Record<string, unknown>): ContactInquiryRecord {
  return {
    id: Number(row.id),
    referenceNo: String(row.reference_no),
    name: String(row.name),
    company: String(row.company ?? ""),
    email: String(row.email),
    phone: String(row.phone),
    subject: String(row.subject),
    message: String(row.message),
    status: String(row.status) as ContactInquiryRecord["status"],
    createdAt: String(row.created_at),
  };
}

export function createBooking(input: BookingCreateInput): {
  booking: BookingWithEvents;
  deduplicated: boolean;
} {
  const db = getDb();
  const idempotencyKey = input.idempotencyKey?.trim() || null;

  if (idempotencyKey) {
    const existingRow = db
      .prepare("SELECT reference_no FROM bookings WHERE idempotency_key = ?")
      .get(idempotencyKey) as { reference_no: string } | undefined;
    if (existingRow) {
      const existing = getBookingWithEventsByRef(existingRow.reference_no);
      if (existing) {
        return { booking: existing, deduplicated: true };
      }
    }
  }

  const referenceNo = generateUniqueReference("CTX", "bookings");
  const receiptToken = crypto.randomBytes(16).toString("hex");
  const nowIso = new Date().toISOString();

  db.exec("BEGIN IMMEDIATE");
  try {
    const insertBooking = db.prepare(`
      INSERT INTO bookings (
        reference_no, receipt_token, idempotency_key,
        pickup_city, pickup_address, pickup_contact_name, pickup_contact_phone,
        delivery_city, delivery_address, delivery_contact_name, delivery_contact_phone,
        shipment_type, pickup_date, cargo_category, cargo_details, weight_kg, package_count,
        special_instructions, customer_name, company_name, contact_phone, contact_email,
        booking_notes, current_status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'BOOKING_CONFIRMED', ?, ?)
    `);

    const result = insertBooking.run(
      referenceNo,
      receiptToken,
      idempotencyKey,
      input.pickupCity,
      input.pickupAddress,
      input.pickupContactName,
      input.pickupContactPhone,
      input.deliveryCity,
      input.deliveryAddress,
      input.deliveryContactName,
      input.deliveryContactPhone,
      input.shipmentType,
      input.pickupDate,
      input.cargoCategory,
      input.cargoDetails,
      input.weightKg,
      input.packageCount ?? 1,
      input.specialInstructions ?? "",
      input.customerName,
      input.companyName ?? "",
      input.contactPhone,
      input.contactEmail,
      input.bookingNotes ?? "",
      nowIso,
      nowIso
    );

    const bookingId = Number(result.lastInsertRowid);

    const insertEvent = db.prepare(`
      INSERT INTO tracking_events (booking_id, status, location, notes, updated_by, created_at)
      VALUES (?, 'BOOKING_CONFIRMED', ?, ?, 'Customer Portal', ?)
    `);

    insertEvent.run(
      bookingId,
      input.pickupCity,
      "Shipment booking confirmed and queued for dispatch scheduling.",
      nowIso
    );

    db.exec("COMMIT");

    const created = getBookingWithEventsByRef(referenceNo);
    if (!created) {
      throw new Error("Created booking could not be retrieved.");
    }
    return { booking: created, deduplicated: false };
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function getBookingWithEventsByRef(referenceNo: string): BookingWithEvents | null {
  const db = getDb();
  const normalized = referenceNo.trim().toUpperCase();
  const row = db
    .prepare("SELECT * FROM bookings WHERE reference_no = ?")
    .get(normalized) as Record<string, unknown> | undefined;

  if (!row) return null;

  const booking = mapBookingRow(row);
  const eventsRows = db
    .prepare("SELECT * FROM tracking_events WHERE booking_id = ? ORDER BY id ASC")
    .all(booking.id) as Record<string, unknown>[];

  return {
    ...booking,
    events: eventsRows.map(mapEventRow),
  };
}

export interface ListBookingsParams {
  status?: string;
  shipmentType?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortDir?: string;
  page?: number;
  pageSize?: number;
}

const SORT_COLUMNS: Record<string, string> = {
  created_at: "created_at",
  pickup_date: "pickup_date",
  reference_no: "reference_no",
  current_status: "current_status",
  weight_kg: "weight_kg",
  customer_name: "customer_name",
};

export function listBookingsPaginated(params?: ListBookingsParams): {
  bookings: BookingWithEvents[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
} {
  const db = getDb();
  const conditions: string[] = [];
  const bindParams: (string | number)[] = [];

  if (params?.status && params.status !== "ALL") {
    if (params.status === "BOOKING_CONFIRMED") {
      conditions.push("(current_status = 'BOOKING_CONFIRMED' OR current_status = 'BOOKING_RECEIVED')");
    } else {
      conditions.push("current_status = ?");
      bindParams.push(params.status);
    }
  }

  if (params?.shipmentType && params.shipmentType !== "ALL") {
    conditions.push("shipment_type = ?");
    bindParams.push(params.shipmentType);
  }

  if (params?.dateFrom && /^\d{4}-\d{2}-\d{2}$/.test(params.dateFrom)) {
    conditions.push("pickup_date >= ?");
    bindParams.push(params.dateFrom);
  }

  if (params?.dateTo && /^\d{4}-\d{2}-\d{2}$/.test(params.dateTo)) {
    conditions.push("pickup_date <= ?");
    bindParams.push(params.dateTo);
  }

  if (params?.search && params.search.trim().length > 0) {
    const q = `%${params.search.trim()}%`;
    conditions.push(
      "(reference_no LIKE ? OR pickup_city LIKE ? OR delivery_city LIKE ? OR customer_name LIKE ? OR company_name LIKE ? OR contact_phone LIKE ?)"
    );
    bindParams.push(q, q, q, q, q, q);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const countRow = db
    .prepare(`SELECT COUNT(*) as total FROM bookings ${whereClause}`)
    .get(...bindParams) as { total: number };
  const totalCount = Number(countRow?.total ?? 0);

  const pageSize = Math.min(50, Math.max(1, Number(params?.pageSize ?? 10) || 10));
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const page = Math.min(totalPages, Math.max(1, Number(params?.page ?? 1) || 1));
  const offset = (page - 1) * pageSize;

  const sortCol = SORT_COLUMNS[params?.sortBy ?? ""] ?? "created_at";
  const sortDir = params?.sortDir?.toLowerCase() === "asc" ? "ASC" : "DESC";

  const bookingRows = db
    .prepare(
      `SELECT * FROM bookings ${whereClause}
       ORDER BY ${sortCol} ${sortDir}, id DESC
       LIMIT ? OFFSET ?`
    )
    .all(...bindParams, pageSize, offset) as Record<string, unknown>[];

  const eventStmt = db.prepare("SELECT * FROM tracking_events WHERE booking_id = ? ORDER BY id ASC");

  const bookings = bookingRows.map((row) => {
    const booking = mapBookingRow(row);
    const eventsRows = eventStmt.all(booking.id) as Record<string, unknown>[];
    return {
      ...booking,
      events: eventsRows.map(mapEventRow),
    };
  });

  return {
    bookings,
    totalCount,
    page,
    pageSize,
    totalPages,
  };
}

export function getAdminDashboardAnalytics(): DashboardAnalytics {
  const db = getDb();

  const statusRows = db
    .prepare("SELECT current_status, COUNT(*) as count FROM bookings GROUP BY current_status")
    .all() as { current_status: string; count: number }[];

  const byStatusMap = new Map<BookingStatusCode, number>();
  let totalBookings = 0;
  for (const r of statusRows) {
    const normalized = normalizeStageCode(String(r.current_status) as BookingStatusCode);
    const count = Number(r.count);
    totalBookings += count;
    byStatusMap.set(normalized, (byStatusMap.get(normalized) ?? 0) + count);
  }

  const weightRow = db
    .prepare("SELECT COALESCE(SUM(weight_kg), 0) as totalWeight FROM bookings")
    .get() as { totalWeight: number };

  const inquiryCountRow = db
    .prepare("SELECT COUNT(*) as count FROM contact_inquiries WHERE status = 'NEW'")
    .get() as { count: number };

  const typeRows = db
    .prepare(
      "SELECT shipment_type, COUNT(*) as count, COALESCE(SUM(weight_kg), 0) as totalWeight FROM bookings GROUP BY shipment_type ORDER BY count DESC"
    )
    .all() as { shipment_type: string; count: number; totalWeight: number }[];

  const trendRows = db
    .prepare(
      `SELECT substr(created_at, 1, 10) as day, COUNT(*) as count
       FROM bookings
       GROUP BY day
       ORDER BY day DESC
       LIMIT 14`
    )
    .all() as { day: string; count: number }[];

  const corridorRows = db
    .prepare(
      `SELECT pickup_city || ' → ' || delivery_city as route, COUNT(*) as count
       FROM bookings
       GROUP BY pickup_city, delivery_city
       ORDER BY count DESC
       LIMIT 5`
    )
    .all() as { route: string; count: number }[];

  const allStatusesOrder: BookingStatusCode[] = [
    "BOOKING_CONFIRMED",
    "PICKUP_SCHEDULED",
    "CARGO_PICKED_UP",
    "IN_TRANSIT",
    "REACHED_DESTINATION_HUB",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
  ];

  return {
    stats: {
      totalBookings,
      pendingDispatch:
        (byStatusMap.get("BOOKING_CONFIRMED") ?? 0) + (byStatusMap.get("PICKUP_SCHEDULED") ?? 0),
      activeTransit:
        (byStatusMap.get("CARGO_PICKED_UP") ?? 0) +
        (byStatusMap.get("IN_TRANSIT") ?? 0) +
        (byStatusMap.get("REACHED_DESTINATION_HUB") ?? 0) +
        (byStatusMap.get("OUT_FOR_DELIVERY") ?? 0),
      delivered: byStatusMap.get("DELIVERED") ?? 0,
      cancelled: byStatusMap.get("CANCELLED") ?? 0,
      openInquiries: Number(inquiryCountRow?.count ?? 0),
      totalWeightKg: Number(weightRow?.totalWeight ?? 0),
    },
    byStatus: allStatusesOrder.map((code) => ({
      status: code,
      label: STATUS_LABELS[code],
      count: byStatusMap.get(code) ?? 0,
    })),
    byShipmentType: typeRows.map((r) => {
      const code = r.shipment_type as ShipmentTypeCode;
      return {
        shipmentType: code,
        label: SHIPMENT_TYPE_LABELS[code] ?? code,
        count: Number(r.count),
        totalWeightKg: Number(r.totalWeight),
      };
    }),
    recentTrend: [...trendRows].reverse().map((r) => ({
      date: r.day,
      count: Number(r.count),
    })),
    topCorridors: corridorRows.map((r) => ({
      route: r.route,
      count: Number(r.count),
    })),
  };
}

export function getBookingStats() {
  return getAdminDashboardAnalytics().stats;
}

export function listCustomersSummary(): CustomerSummaryRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
         customer_name,
         MAX(company_name) as company_name,
         contact_email,
         MAX(contact_phone) as contact_phone,
         COUNT(*) as booking_count,
         COALESCE(SUM(weight_kg), 0) as total_weight_kg,
         MAX(created_at) as latest_booking_at
       FROM bookings
       GROUP BY LOWER(contact_email), LOWER(customer_name)
       ORDER BY latest_booking_at DESC`
    )
    .all() as Record<string, unknown>[];

  const latestStmt = db.prepare(
    `SELECT reference_no, pickup_city, delivery_city
     FROM bookings
     WHERE LOWER(contact_email) = LOWER(?) AND LOWER(customer_name) = LOWER(?)
     ORDER BY created_at DESC, id DESC
     LIMIT 1`
  );

  return rows.map((r) => {
    const email = String(r.contact_email);
    const name = String(r.customer_name);
    const latest = latestStmt.get(email, name) as
      | { reference_no: string; pickup_city: string; delivery_city: string }
      | undefined;

    return {
      customerName: name,
      companyName: String(r.company_name ?? ""),
      contactEmail: email,
      contactPhone: String(r.contact_phone),
      bookingCount: Number(r.booking_count),
      totalWeightKg: Number(r.total_weight_kg),
      latestRoute: latest ? `${latest.pickup_city} → ${latest.delivery_city}` : "",
      latestBookingRef: latest?.reference_no ?? "",
      latestBookingAt: String(r.latest_booking_at),
    };
  });
}

export type UpdateStatusOutcome =
  | { ok: true; booking: BookingWithEvents }
  | { ok: false; code: "NOT_FOUND" | "INVALID_TRANSITION"; error: string };

export function updateBookingStatus(
  referenceNo: string,
  payload: {
    status: BookingStatusCode;
    location: string;
    notes: string;
    updatedBy: string;
  }
): UpdateStatusOutcome {
  const db = getDb();
  const normalizedRef = referenceNo.trim().toUpperCase();
  const targetStatus = normalizeStageCode(payload.status);
  const nowIso = new Date().toISOString();

  db.exec("BEGIN IMMEDIATE");
  try {
    const row = db
      .prepare("SELECT id, current_status FROM bookings WHERE reference_no = ?")
      .get(normalizedRef) as { id: number; current_status: string } | undefined;

    if (!row) {
      db.exec("ROLLBACK");
      return { ok: false, code: "NOT_FOUND", error: "Booking reference not found." };
    }

    const currentStatus = normalizeStageCode(row.current_status as BookingStatusCode);
    if (!isValidStatusTransition(currentStatus, targetStatus)) {
      db.exec("ROLLBACK");
      return {
        ok: false,
        code: "INVALID_TRANSITION",
        error: `Cannot transition booking from "${STATUS_LABELS[currentStatus]}" to "${STATUS_LABELS[targetStatus]}".`,
      };
    }

    db.prepare("UPDATE bookings SET current_status = ?, updated_at = ? WHERE id = ?").run(
      targetStatus,
      nowIso,
      row.id
    );

    db.prepare(
      `INSERT INTO tracking_events (booking_id, status, location, notes, updated_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(row.id, targetStatus, payload.location, payload.notes, payload.updatedBy, nowIso);

    db.exec("COMMIT");
    const updated = getBookingWithEventsByRef(normalizedRef);
    if (!updated) {
      return { ok: false, code: "NOT_FOUND", error: "Booking reference not found." };
    }
    return { ok: true, booking: updated };
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function updateBookingDetails(
  referenceNo: string,
  input: AdminBookingEditInput,
  updatedBy: string
): UpdateStatusOutcome {
  const db = getDb();
  const normalizedRef = referenceNo.trim().toUpperCase();
  const nowIso = new Date().toISOString();

  db.exec("BEGIN IMMEDIATE");
  try {
    const row = db
      .prepare("SELECT id, current_status, pickup_city FROM bookings WHERE reference_no = ?")
      .get(normalizedRef) as
      | { id: number; current_status: string; pickup_city: string }
      | undefined;

    if (!row) {
      db.exec("ROLLBACK");
      return { ok: false, code: "NOT_FOUND", error: "Booking reference not found." };
    }

    const currentStatus = normalizeStageCode(row.current_status as BookingStatusCode);
    if (currentStatus === "DELIVERED" || currentStatus === "CANCELLED") {
      db.exec("ROLLBACK");
      return {
        ok: false,
        code: "INVALID_TRANSITION",
        error: `Cannot edit a booking in terminal status "${STATUS_LABELS[currentStatus]}".`,
      };
    }

    db.prepare(
      `UPDATE bookings SET
        pickup_address = ?,
        pickup_contact_name = ?,
        pickup_contact_phone = ?,
        delivery_address = ?,
        delivery_contact_name = ?,
        delivery_contact_phone = ?,
        pickup_date = ?,
        cargo_details = ?,
        special_instructions = ?,
        booking_notes = ?,
        updated_at = ?
       WHERE id = ?`
    ).run(
      input.pickupAddress,
      input.pickupContactName,
      input.pickupContactPhone,
      input.deliveryAddress,
      input.deliveryContactName,
      input.deliveryContactPhone,
      input.pickupDate,
      input.cargoDetails,
      input.specialInstructions ?? "",
      input.bookingNotes ?? "",
      nowIso,
      row.id
    );

    db.prepare(
      `INSERT INTO tracking_events (booking_id, status, location, notes, updated_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      row.id,
      currentStatus,
      row.pickup_city,
      `Booking details updated by operations: ${input.editReason}`,
      updatedBy,
      nowIso
    );

    db.exec("COMMIT");
    const updated = getBookingWithEventsByRef(normalizedRef);
    if (!updated) {
      return { ok: false, code: "NOT_FOUND", error: "Booking reference not found." };
    }
    return { ok: true, booking: updated };
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function createContactInquiry(input: ContactCreateInput): ContactInquiryRecord {
  const db = getDb();
  const referenceNo = generateUniqueReference("INQ", "contact_inquiries");
  const nowIso = new Date().toISOString();

  db.prepare(
    `INSERT INTO contact_inquiries (reference_no, name, company, email, phone, subject, message, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'NEW', ?)`
  ).run(
    referenceNo,
    input.name,
    input.company ?? "",
    input.email,
    input.phone,
    input.subject,
    input.message,
    nowIso
  );

  const row = db
    .prepare("SELECT * FROM contact_inquiries WHERE reference_no = ?")
    .get(referenceNo) as Record<string, unknown>;
  return mapInquiryRow(row);
}

export function listContactInquiries(): ContactInquiryRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM contact_inquiries ORDER BY created_at DESC, id DESC")
    .all() as Record<string, unknown>[];
  return rows.map(mapInquiryRow);
}

export function updateContactInquiryStatus(
  referenceNo: string,
  status: ContactInquiryRecord["status"]
): ContactInquiryRecord | null {
  const db = getDb();
  const normalized = referenceNo.trim().toUpperCase();
  const existing = db
    .prepare("SELECT * FROM contact_inquiries WHERE reference_no = ?")
    .get(normalized) as Record<string, unknown> | undefined;

  if (!existing) return null;

  db.prepare("UPDATE contact_inquiries SET status = ? WHERE reference_no = ?").run(
    status,
    normalized
  );

  const updated = db
    .prepare("SELECT * FROM contact_inquiries WHERE reference_no = ?")
    .get(normalized) as Record<string, unknown>;
  return mapInquiryRow(updated);
}
