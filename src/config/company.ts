export type ShipmentTypeCode =
  | "FTL"
  | "PTL"
  | "EXPRESS"
  | "BUSINESS_LOGISTICS"
  | "NATIONWIDE_CARGO";

export type TrackingStageCode =
  | "BOOKING_CONFIRMED"
  | "PICKUP_SCHEDULED"
  | "CARGO_PICKED_UP"
  | "IN_TRANSIT"
  | "REACHED_DESTINATION_HUB"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED";

export type BookingStatusCode = TrackingStageCode | "BOOKING_RECEIVED" | "CANCELLED";

export interface ServiceDefinition {
  slug: string;
  code: ShipmentTypeCode;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  idealFor: string[];
}

export interface NetworkCorridor {
  id: string;
  zone: string;
  label: string;
  hubPlaceholder: string;
  coveragePlaceholder: string;
  /** Percentage coordinates relative to the India map SVG viewBox (0-100) */
  x: number;
  y: number;
}

/**
 * Editable corporate configuration for CARTEX – National Transport.
 * Replace placeholder corporate contact details, registration data, and
 * operational hub addresses before production launch.
 */
export const COMPANY_CONFIG = {
  brandName: "CARTEX – National Transport",
  shortName: "CARTEX",
  subtitle: "NATIONAL TRANSPORT",
  tagline: "Your Trusted Partner in Nationwide Transportation",
  footerSummary:
    "Reliable, efficient and secure freight transportation solutions connecting commercial corridors across India.",
  /** Editable placeholders — do not invent live claims or unverified offices */
  contact: {
    phoneDisplay: "[Corporate Support Number Placeholder]",
    emailDisplay: "[Dispatch Email Placeholder]",
    headOfficeDisplay: "[Head Office Address Placeholder — India]",
    operationsHours: "[Operations Hours Placeholder — Mon to Sat]",
    gstPlaceholder: "[Company Registration / GSTIN Placeholder]",
  },
  about: {
    heading: "About CARTEX – National Transport",
    lead: "We are committed to providing reliable, efficient and secure transportation solutions across India. With a focus on customer satisfaction and operational excellence, CARTEX helps businesses move forward.",
    missionTitle: "Our Mission",
    missionText:
      "To deliver dependable, transparent, and well-coordinated road freight transportation that empowers commercial enterprises and supply chains nationwide.",
    commitmentTitle: "Our Commitment",
    commitmentText:
      "Every consignment is handled with disciplined scheduling, clear milestone accountability, and dedicated cargo care from pickup dispatch to final delivery.",
    editableProfileNote:
      "Corporate background details, compliance registrations, and branch directory placeholders can be updated directly in src/config/company.ts.",
    placeholders: [
      { label: "Established", value: "[Company Founding Year Placeholder]" },
      { label: "Headquarters", value: "[Primary Corporate Office Placeholder]" },
      { label: "Fleet & Partners", value: "[Verified Fleet Specifications Placeholder]" },
      { label: "Compliance", value: "[Transport Registration & Tax ID Placeholder]" },
    ],
  },
} as const;

export const SERVICES: ServiceDefinition[] = [
  {
    slug: "full-truck-load",
    code: "FTL",
    title: "Full Truck Load (FTL)",
    shortTitle: "Full Truck Load",
    tagline: "Dedicated trucks for your large shipments",
    description:
      "Exclusive point-to-point vehicle allocation for high-volume commercial consignments requiring direct transit without intermediate re-handling.",
    image: "/images/service-ftl.jpg",
    imageAlt: "Heavy commercial semi-truck transporting full truck load cargo on a national highway",
    highlights: [
      "Dedicated vehicle capacity reserved solely for your consignment",
      "Direct origin-to-destination routing with minimal handling",
      "Structured pickup windows and milestone status updates",
      "Suitable for heavy industrial, manufacturing, and bulk B2B cargo",
    ],
    idealFor: [
      "Palletized industrial goods and machinery",
      "Bulk raw materials and finished inventory",
      "Single-consignee factory-to-warehouse transfers",
    ],
  },
  {
    slug: "part-truck-load",
    code: "PTL",
    title: "Part Truck Load (PTL)",
    shortTitle: "Part Truck Load",
    tagline: "Cost-effective solution for smaller loads",
    description:
      "Structured load consolidation enabling businesses to ship partial truck volumes economically while maintaining organized cargo segregation and tracking.",
    image: "/images/service-ptl.jpg",
    imageAlt: "Organized logistics warehouse with palletized cargo boxes ready for part truck load dispatch",
    highlights: [
      "Pay strictly for the cargo volume and weight your shipment occupies",
      "Careful pallet consolidation and protective load securing",
      "Consistent scheduled dispatches across primary transit routes",
      "Full booking reference visibility from pickup to hub delivery",
    ],
    idealFor: [
      "Medium-sized commercial dispatches and cartons",
      "Regional distributor replenishments",
      "Recurring B2B shipments under full-truck capacity",
    ],
  },
  {
    slug: "express-transportation",
    code: "EXPRESS",
    title: "Express Transportation",
    shortTitle: "Express Transportation",
    tagline: "Faster delivery, greater efficiency",
    description:
      "Priority-scheduled road transport designed for time-critical commercial shipments requiring expedited dispatch and closely coordinated handoffs.",
    image: "/images/service-express.jpg",
    imageAlt: "Modern express commercial box truck moving swiftly along a highway at dawn",
    highlights: [
      "Priority booking queue and expedited dispatch coordination",
      "Tight transit milestone monitoring managed by operations",
      "Streamlined loading and unloading protocols",
      "Dependable turnaround for urgent commercial commitments",
    ],
    idealFor: [
      "Time-sensitive production components and spare parts",
      "Urgent retail and commercial restocking",
      "High-priority intercity B2B consignments",
    ],
  },
  {
    slug: "business-logistics",
    code: "BUSINESS_LOGISTICS",
    title: "Business Logistics",
    shortTitle: "Business Logistics",
    tagline: "End-to-end logistics support",
    description:
      "Coordinated freight planning and recurring transport execution tailored to corporate supply chains, manufacturers, and multi-site enterprises.",
    image: "/images/service-logistics.jpg",
    imageAlt: "High-bay corporate fulfillment and distribution center interior with organized racking",
    highlights: [
      "Planned recurring pickup schedules aligned with production cycles",
      "Unified shipment reference management and status documentation",
      "Flexible FTL and PTL allocation based on seasonal demand",
      "Dedicated commercial dispatch coordination desk",
    ],
    idealFor: [
      "Enterprise manufacturing outbound distribution",
      "Warehouse-to-warehouse inventory balancing",
      "Contracted B2B supply chain transportation",
    ],
  },
  {
    slug: "nationwide-cargo-transportation",
    code: "NATIONWIDE_CARGO",
    title: "Nationwide Cargo Transportation",
    shortTitle: "Nationwide Cargo",
    tagline: "Across India, with trust",
    description:
      "Long-haul interstate freight corridors connecting major commercial zones across India under disciplined cargo handling and operational oversight.",
    image: "/images/service-cargo.jpg",
    imageAlt: "Intermodal freight terminal with aligned commercial cargo containers and transport trucks",
    highlights: [
      "Interstate long-distance corridor planning across India",
      "Consistent load verification and milestone checkpoint logging",
      "Adaptable capacity for containerized and boxed freight",
      "Transparent customer tracking from dispatch to destination",
    ],
    idealFor: [
      "Cross-country commercial cargo movements",
      "Inter-regional wholesale and trade distribution",
      "Multi-zone freight deliveries requiring structured transit",
    ],
  },
];

export const SHIPMENT_TYPE_LABELS: Record<ShipmentTypeCode, string> = {
  FTL: "Full Truck Load (FTL)",
  PTL: "Part Truck Load (PTL)",
  EXPRESS: "Express Transportation",
  BUSINESS_LOGISTICS: "Business Logistics",
  NATIONWIDE_CARGO: "Nationwide Cargo Transportation",
};

export const WHY_CHOOSE_PILLARS = [
  {
    id: "reliable",
    title: "Reliable Transportation",
    description:
      "Consistent operational execution backed by structured dispatch workflows and clear communication.",
    icon: "shield-check",
  },
  {
    id: "network",
    title: "Nationwide Network",
    description:
      "Coordinated long-haul corridors connecting regional commercial centers across India.",
    icon: "map-pin",
  },
  {
    id: "ontime",
    title: "On-Time Delivery",
    description:
      "Disciplined route scheduling and proactive milestone updates focused on dependable arrival.",
    icon: "clock",
  },
  {
    id: "secure",
    title: "Secure Cargo Handling",
    description:
      "Careful load stowage, verified pickup handoffs, and accountable custody at every checkpoint.",
    icon: "lock",
  },
  {
    id: "fleet",
    title: "Professional Fleet",
    description:
      "Well-maintained commercial transport vehicles suited for full, partial, and express cargo.",
    icon: "truck",
  },
  {
    id: "support",
    title: "Customer Support",
    description:
      "Responsive dispatch assistance and straightforward booking tracking whenever your team needs answers.",
    icon: "headphones",
  },
] as const;

export const TRACKING_STAGES: {
  code: TrackingStageCode;
  label: string;
  description: string;
}[] = [
  {
    code: "BOOKING_CONFIRMED",
    label: "Booking Confirmed",
    description: "Shipment booking confirmed and assigned a unique CARTEX reference number.",
  },
  {
    code: "PICKUP_SCHEDULED",
    label: "Pickup Scheduled",
    description: "Operations team has confirmed vehicle allocation and pickup schedule.",
  },
  {
    code: "CARGO_PICKED_UP",
    label: "Cargo Picked Up",
    description: "Consignment collected from the specified pickup location and verified.",
  },
  {
    code: "IN_TRANSIT",
    label: "In Transit",
    description: "Shipment is actively moving along the designated highway corridor.",
  },
  {
    code: "REACHED_DESTINATION_HUB",
    label: "Reached Destination Hub",
    description: "Cargo has arrived at the destination region staging facility.",
  },
  {
    code: "OUT_FOR_DELIVERY",
    label: "Out for Delivery",
    description: "Consignment is dispatched for final drop-off at the delivery address.",
  },
  {
    code: "DELIVERED",
    label: "Delivered",
    description: "Shipment delivered and signed off at the destination address.",
  },
];

export const STATUS_LABELS: Record<BookingStatusCode, string> = {
  BOOKING_CONFIRMED: "Booking Confirmed",
  BOOKING_RECEIVED: "Booking Confirmed",
  PICKUP_SCHEDULED: "Pickup Scheduled",
  CARGO_PICKED_UP: "Cargo Picked Up",
  IN_TRANSIT: "In Transit",
  REACHED_DESTINATION_HUB: "Reached Destination Hub",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export function normalizeStageCode(status: BookingStatusCode): BookingStatusCode {
  return status === "BOOKING_RECEIVED" ? "BOOKING_CONFIRMED" : status;
}

export function getAllowedNextStatuses(current: BookingStatusCode): BookingStatusCode[] {
  const normalized = normalizeStageCode(current);
  if (normalized === "DELIVERED" || normalized === "CANCELLED") {
    return [];
  }
  const currentIndex = TRACKING_STAGES.findIndex((s) => s.code === normalized);
  if (currentIndex === -1) return [];
  const forwardAndSame = TRACKING_STAGES.slice(currentIndex).map((s) => s.code);
  return [...forwardAndSame, "CANCELLED"];
}

/**
 * Editable nationwide corridor placeholders.
 * Coordinates map to the stylized India SVG in NationwideNetwork.tsx (viewBox 0 0 100 110).
 * Update hubPlaceholder & coveragePlaceholder with confirmed regional office locations when finalized.
 */
export const NETWORK_CORRIDORS: NetworkCorridor[] = [
  {
    id: "north",
    zone: "North Zone Corridor",
    label: "Northern Transit Corridor",
    hubPlaceholder: "[North Hub Location Placeholder]",
    coveragePlaceholder: "Configurable northern highway connectivity & dispatch schedule",
    x: 42,
    y: 28,
  },
  {
    id: "west",
    zone: "West Zone Corridor",
    label: "Western Industrial Corridor",
    hubPlaceholder: "[West Hub Location Placeholder]",
    coveragePlaceholder: "Configurable western commercial & port link coverage",
    x: 27,
    y: 57,
  },
  {
    id: "central",
    zone: "Central Zone Corridor",
    label: "Central Interchange Corridor",
    hubPlaceholder: "[Central Hub Location Placeholder]",
    coveragePlaceholder: "Configurable cross-country staging & transit relay",
    x: 46,
    y: 52,
  },
  {
    id: "east",
    zone: "East Zone Corridor",
    label: "Eastern Commercial Corridor",
    hubPlaceholder: "[East Hub Location Placeholder]",
    coveragePlaceholder: "Configurable eastern freight & distribution corridor",
    x: 70,
    y: 48,
  },
  {
    id: "south",
    zone: "South Zone Corridor",
    label: "Southern Express Corridor",
    hubPlaceholder: "[South Hub Location Placeholder]",
    coveragePlaceholder: "Configurable southern manufacturing & metro transit",
    x: 44,
    y: 82,
  },
];

export const INDIAN_CITIES = [
  "Mumbai, Maharashtra",
  "Delhi NCR",
  "Bengaluru, Karnataka",
  "Chennai, Tamil Nadu",
  "Hyderabad, Telangana",
  "Pune, Maharashtra",
  "Ahmedabad, Gujarat",
  "Kolkata, West Bengal",
  "Jaipur, Rajasthan",
  "Surat, Gujarat",
  "Lucknow, Uttar Pradesh",
  "Indore, Madhya Pradesh",
  "Nagpur, Maharashtra",
  "Kochi, Kerala",
  "Chandigarh",
  "Coimbatore, Tamil Nadu",
  "Visakhapatnam, Andhra Pradesh",
  "Bhopal, Madhya Pradesh",
  "Patna, Bihar",
  "Guwahati, Assam",
  "Other City / Custom Location",
] as const;

export const CARGO_CATEGORIES = [
  "Industrial Machinery & Parts",
  "Palletized FMCG / Retail Goods",
  "Manufacturing Raw Materials",
  "Electronics & Commercial Equipment",
  "Textiles & Apparel",
  "Pharmaceutical / Medical Supplies",
  "Automotive Components",
  "General Commercial Cargo",
] as const;
