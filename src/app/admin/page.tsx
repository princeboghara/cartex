import type { Metadata } from "next";
import { AdminPortal } from "@/components/AdminPortal";

export const metadata: Metadata = {
  title: "Admin Operations Dashboard",
  description:
    "CARTEX – National Transport secure admin dashboard for booking management, shipment tracking updates, and analytics.",
};

export default function AdminPage() {
  return <AdminPortal />;
}
