# CARTEX – National Transport

Corporate freight website, multi-step shipment booking system, event-based shipment tracking portal, and separated admin operations dashboard built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Zod, and SQLite (`node:sqlite`).

## Features

- **Corporate Landing Page (`/`)**: Sticky navigation header, hero section with India corridor map visual, integrated multi-step booking bar, 5 service divisions, 6 operational pillars, interactive Nationwide Network corridor map, About section, CTA banner, and corporate footer.
- **Shipment Booking (`/book`)**: Multi-step booking workflow capturing pickup/delivery locations and contacts, shipment type (`FTL`, `PTL`, `EXPRESS`, `BUSINESS_LOGISTICS`, `NATIONWIDE_CARGO`), goods details, customer details, server-side Zod validation, idempotency deduplication, SQLite persistence, unique `CTX-YYMMDD-XXXXX` reference generation, and printable receipt (`/bookings/[ref]`).
- **Shipment Tracking (`/track`)**: Search by booking reference to inspect the 7-stage milestone timeline (`Booking Confirmed` through `Delivered`), recorded checkpoint history, and privacy-masked shipment details.
- **Separated Admin Operations Dashboard (`/admin`)**: Protected by HMAC-SHA256 `HttpOnly` session cookies and rate limiting, featuring live SQLite analytics and charts, server-backed search/filtering/sorting/pagination, booking editing, status transition validation, customer directory, and contact inquiry management.

## Getting Started

Requirements: Node.js `>=22.5` (tested on Node `26.4.0` with built-in `node:sqlite`).

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build

```bash
npm run lint
npm run typecheck
npm run build
npm run start
```

### Configuration

- Copy `.env.example` to `.env.local` and configure `CARTEX_ADMIN_USER`, `CARTEX_ADMIN_PASSWORD`, and `CARTEX_SESSION_SECRET` before deploying.
- Update company contact placeholders, profile details, and regional hub placeholders in `src/config/company.ts`.
