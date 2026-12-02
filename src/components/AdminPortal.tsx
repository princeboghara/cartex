"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  EyeOff,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Truck,
  Users,
  X,
} from "lucide-react";
import {
  COMPANY_CONFIG,
  SERVICES,
  SHIPMENT_TYPE_LABELS,
  STATUS_LABELS,
} from "@/config/company";
import { AdminBookingDialog } from "@/components/AdminBookingModals";
import { ShipmentTrendChart, StatusDonutChart } from "@/components/AdminCharts";
import { StatusBadge } from "@/components/StatusBadge";
import type {
  BookingWithEvents,
  ContactInquiryRecord,
  CustomerSummaryRecord,
  DashboardAnalytics,
} from "@/lib/db";

type AdminSection =
  | "dashboard"
  | "bookings"
  | "tracking"
  | "customers"
  | "reports"
  | "settings";

type SortColumn =
  | "created_at"
  | "pickup_date"
  | "reference_no"
  | "current_status"
  | "customer_name";

const EMPTY_ANALYTICS: DashboardAnalytics = {
  stats: {
    totalBookings: 0,
    pendingDispatch: 0,
    activeTransit: 0,
    delivered: 0,
    cancelled: 0,
    openInquiries: 0,
    totalWeightKg: 0,
  },
  byStatus: [],
  byShipmentType: [],
  recentTrend: [],
  topCorridors: [],
};

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function AdminPortal() {
  const uid = useId();
  const detailDialogRef = useRef<HTMLDialogElement | null>(null);
  const mobileDrawerRef = useRef<HTMLDialogElement | null>(null);

  // Auth state
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Active section
  const [section, setSection] = useState<AdminSection>("dashboard");

  // Query parameters (server-backed filtering, sorting, pagination)
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState<SortColumn>("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Live data state
  const [analytics, setAnalytics] = useState<DashboardAnalytics>(EMPTY_ANALYTICS);
  const [bookings, setBookings] = useState<BookingWithEvents[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [customers, setCustomers] = useState<CustomerSummaryRecord[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiryRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [sortStatusAnnouncement, setSortStatusAnnouncement] = useState("");
  const [toastBanner, setToastBanner] = useState("");

  // Booking detail/edit/status dialog state
  const [selectedBooking, setSelectedBooking] = useState<BookingWithEvents | null>(null);
  const [dialogMode, setDialogMode] = useState<"view" | "status" | "edit">("view");

  const loadSnapshot = useCallback(
    async (opts: {
      status: string;
      shipmentType: string;
      search: string;
      dateFrom: string;
      dateTo: string;
      sortBy: SortColumn;
      sortDir: "asc" | "desc";
      page: number;
      pageSize: number;
    }) => {
      const qs = new URLSearchParams();
      if (opts.status !== "ALL") qs.set("status", opts.status);
      if (opts.shipmentType !== "ALL") qs.set("shipmentType", opts.shipmentType);
      if (opts.search.trim()) qs.set("search", opts.search.trim());
      if (opts.dateFrom) qs.set("dateFrom", opts.dateFrom);
      if (opts.dateTo) qs.set("dateTo", opts.dateTo);
      qs.set("sortBy", opts.sortBy);
      qs.set("sortDir", opts.sortDir);
      qs.set("page", String(opts.page));
      qs.set("pageSize", String(opts.pageSize));

      const [bRes, rRes, iRes] = await Promise.all([
        fetch(`/api/admin/bookings?${qs.toString()}`, { cache: "no-store" }),
        fetch("/api/admin/reports", { cache: "no-store" }),
        fetch("/api/admin/inquiries", { cache: "no-store" }),
      ]);

      if (bRes.status === 401 || rRes.status === 401 || iRes.status === 401) {
        return { unauthorized: true as const };
      }

      const bData = bRes.ok
        ? ((await bRes.json()) as {
            analytics: DashboardAnalytics;
            bookings: BookingWithEvents[];
            totalCount: number;
            page: number;
            totalPages: number;
          })
        : null;
      const rData = rRes.ok
        ? ((await rRes.json()) as {
            analytics: DashboardAnalytics;
            customers: CustomerSummaryRecord[];
          })
        : null;
      const iData = iRes.ok
        ? ((await iRes.json()) as { inquiries: ContactInquiryRecord[] })
        : null;

      return { unauthorized: false as const, bData, rData, iData };
    },
    []
  );

  const refreshData = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await loadSnapshot({
        status: statusFilter,
        shipmentType: typeFilter,
        search: searchQuery,
        dateFrom,
        dateTo,
        sortBy,
        sortDir,
        page,
        pageSize,
      });
      if (res.unauthorized) {
        setAuthenticated(false);
        return;
      }
      if (res.bData) {
        setAnalytics(res.bData.analytics);
        setBookings(res.bData.bookings);
        setTotalCount(res.bData.totalCount);
        setTotalPages(res.bData.totalPages);
      }
      if (res.rData) {
        setCustomers(res.rData.customers);
      }
      if (res.iData) {
        setInquiries(res.iData.inquiries);
      }
    } finally {
      setLoadingData(false);
    }
  }, [
    loadSnapshot,
    statusFilter,
    typeFilter,
    searchQuery,
    dateFrom,
    dateTo,
    sortBy,
    sortDir,
    page,
    pageSize,
  ]);

  // Initial session check
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as { authenticated: boolean; username?: string };
          if (data.authenticated) {
            setAuthenticated(true);
            setUsername(data.username ?? "Admin");
          }
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Load operations data when authenticated or query params change
  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    loadSnapshot({
      status: statusFilter,
      shipmentType: typeFilter,
      search: searchQuery,
      dateFrom,
      dateTo,
      sortBy,
      sortDir,
      page,
      pageSize,
    }).then((res) => {
      if (!active) return;
      if (res.unauthorized) {
        setAuthenticated(false);
        return;
      }
      if (res.bData) {
        setAnalytics(res.bData.analytics);
        setBookings(res.bData.bookings);
        setTotalCount(res.bData.totalCount);
        setTotalPages(res.bData.totalPages);
      }
      if (res.rData) {
        setCustomers(res.rData.customers);
      }
      if (res.iData) {
        setInquiries(res.iData.inquiries);
      }
    });
    return () => {
      active = false;
    };
  }, [
    authenticated,
    loadSnapshot,
    statusFilter,
    typeFilter,
    searchQuery,
    dateFrom,
    dateTo,
    sortBy,
    sortDir,
    page,
    pageSize,
  ]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      const data = (await res.json()) as { error?: string; username?: string };
      if (!res.ok) {
        setLoginError(data.error || "Invalid credentials.");
        return;
      }
      setAuthenticated(true);
      setUsername(data.username ?? loginUsername);
      setLoginPassword("");
    } catch {
      setLoginError("Unable to reach authentication server.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setBookings([]);
    setInquiries([]);
    setCustomers([]);
  };

  const handleSortToggle = (col: SortColumn, label: string) => {
    const nextDir: "asc" | "desc" =
      sortBy === col ? (sortDir === "asc" ? "desc" : "asc") : "asc";
    setSortBy(col);
    setSortDir(nextDir);
    setPage(1);
    setSortStatusAnnouncement(
      `Sorted by ${label}, ${nextDir === "asc" ? "ascending" : "descending"}`
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("ALL");
    setTypeFilter("ALL");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const openBookingModal = (
    booking: BookingWithEvents,
    mode: "view" | "status" | "edit"
  ) => {
    setSelectedBooking(booking);
    setDialogMode(mode);
    detailDialogRef.current?.showModal();
  };

  const closeBookingModal = () => {
    detailDialogRef.current?.close();
    setSelectedBooking(null);
  };

  const handleModalSuccess = async (message: string) => {
    setToastBanner(message);
    closeBookingModal();
    await refreshData();
  };

  const handleInquiryStatusChange = async (
    referenceNo: string,
    status: ContactInquiryRecord["status"]
  ) => {
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ referenceNo, status }),
    });
    if (res.ok) {
      await refreshData();
    }
  };

  const switchSection = (target: AdminSection) => {
    setSection(target);
    mobileDrawerRef.current?.close();
  };

  const NAV_ITEMS: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "bookings", label: "Bookings", icon: ClipboardList },
    { id: "tracking", label: "Shipment Tracking", icon: Truck },
    { id: "customers", label: "Customers", icon: Users },
    { id: "reports", label: "Reports", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  if (checkingSession) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F4F6F8]">
        <Loader2 className="h-8 w-8 animate-spin text-[#0F2942]" aria-label="Checking session" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F4F6F8] px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] p-7 shadow-lg sm:p-8">
          <div className="flex justify-center">
            <Image
              src="/brand/cartex-logo-horizontal.png"
              alt="CARTEX – National Transport"
              width={185}
              height={48}
              className="h-11 w-auto object-contain"
            />
          </div>
          <h1 className="font-heading mt-5 text-center text-2xl font-extrabold text-[#0F2942]">
            Operations Portal Sign In
          </h1>
          <p className="mt-1 text-center text-sm text-[#0F2942]/75">
            Authorized staff sign-in for booking dispatch and tracking updates.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {loginError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#b91c1c]/30 bg-[#fef2f2] px-3.5 py-2.5 text-xs font-semibold text-[#b91c1c]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor={`${uid}-user`}
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
              >
                Operator Email / Username
              </label>
              <input
                id={`${uid}-user`}
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="admin@cartex.in"
                className="cartex-field-control"
              />
            </div>

            <div>
              <label
                htmlFor={`${uid}-pass`}
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#0F2942]"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id={`${uid}-pass`}
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="cartex-field-control pr-12"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 inline-flex h-9 w-9 items-center justify-center rounded-md text-[#0F2942]/70 hover:bg-[#F4F6F8] hover:text-[#0F2942]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#C87D28] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B36C1D] disabled:opacity-70"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In to Admin Dashboard</span>
              )}
            </button>
          </form>

          <p className="mt-5 rounded-lg bg-[#F4F6F8] p-3 text-center text-xs text-[#0F2942]/75">
            Local Dev Default: <code>admin@cartex.in</code> / <code>CartexOps#2026</code>
          </p>

          <div className="mt-4 text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-[#0F2942]/75 hover:text-[#C87D28]"
            >
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeShipmentsQueue = bookings.filter(
    (b) => b.currentStatus !== "DELIVERED" && b.currentStatus !== "CANCELLED"
  );

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== "ALL" ||
    typeFilter !== "ALL" ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const renderSortIcon = (col: SortColumn) => {
    if (sortBy !== col) return <ArrowUpDown className="h-3.5 w-3.5 opacity-45" aria-hidden="true" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#C87D28]" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#C87D28]" aria-hidden="true" />
    );
  };

  return (
    <div className="flex min-h-dvh bg-[#F4F6F8]">
      {/* Desktop Dark Navy Sidebar matching Mockup #3 */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#0F2942] text-white lg:flex">
        <div className="border-b border-white/10 p-5">
          <Link
            href="/"
            className="flex items-center justify-center rounded-lg bg-[#FFFFFF] px-3 py-2 shadow-sm"
            aria-label="CARTEX National Transport Home"
          >
            <Image
              src="/brand/cartex-logo-horizontal.png"
              alt="CARTEX – National Transport"
              width={168}
              height={44}
              className="h-9 w-auto object-contain"
            />
          </Link>
        </div>

        <nav aria-label="Admin sections" className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => switchSection(item.id)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#C87D28] font-semibold text-white shadow-sm"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-1">
          <Link
            href="/"
            className="flex min-h-10 items-center justify-between rounded-lg px-3.5 py-2 text-xs font-medium text-white/75 hover:bg-white/10 hover:text-white"
          >
            <span>Public Website</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white/85 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4 text-[#C87D28]" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-30 border-b border-[#0F2942]/10 bg-[#FFFFFF] px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open admin navigation drawer"
                onClick={() => mobileDrawerRef.current?.showModal()}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#0F2942]/15 text-[#0F2942] hover:bg-[#F4F6F8] lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="lg:hidden">
                <Image
                  src="/brand/cartex-logo-horizontal.png"
                  alt="CARTEX"
                  width={130}
                  height={34}
                  className="h-8 w-auto object-contain"
                />
              </div>

              <div className="hidden lg:block">
                <h1 className="font-heading text-xl font-extrabold text-[#0F2942]">
                  {section === "dashboard"
                    ? "Bookings Dashboard"
                    : NAV_ITEMS.find((i) => i.id === section)?.label}
                </h1>
                <p className="text-xs text-[#0F2942]/65">
                  Manage and monitor shipment bookings, tracking events, and customer operations.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void refreshData()}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#0F2942]/15 bg-[#F4F6F8] px-3.5 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#0F2942] hover:text-white"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <div className="flex items-center gap-2 rounded-lg bg-[#F4F6F8] px-3 py-1.5 text-xs font-semibold text-[#0F2942]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F2942] text-[11px] font-bold text-white">
                  {username.slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden sm:inline">{username}</span>
              </div>
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Mobile Section Title */}
          <div className="lg:hidden">
            <h1 className="font-heading text-2xl font-extrabold text-[#0F2942]">
              {section === "dashboard"
                ? "Bookings Dashboard"
                : NAV_ITEMS.find((i) => i.id === section)?.label}
            </h1>
            <p className="text-xs text-[#0F2942]/70">
              Manage and monitor shipment operations
            </p>
          </div>

          {toastBanner && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-lg border border-[#C87D28]/40 bg-[#FFFFFF] px-4 py-3 text-sm font-semibold text-[#0F2942] shadow-sm"
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#C87D28]" aria-hidden="true" />
                {toastBanner}
              </span>
              <button
                type="button"
                onClick={() => setToastBanner("")}
                aria-label="Dismiss notification"
                className="rounded p-1 hover:bg-[#F4F6F8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Single hidden live region for table sort announcements & sort hint */}
          <div role="status" className="visually-hidden">
            {sortStatusAnnouncement}
          </div>
          <span id={`${uid}-sort-hint`} className="visually-hidden">
            Sortable column
          </span>

          {/* SECTION 1: DASHBOARD OVERVIEW */}
          {section === "dashboard" && (
            <>
              {/* Summary KPI Cards matching Mockup #3 */}
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {[
                  {
                    label: "Total Bookings",
                    value: analytics.stats.totalBookings,
                    sub: `${analytics.stats.totalWeightKg} kg total cargo`,
                    accent: "bg-[#0F2942] text-white",
                  },
                  {
                    label: "In Transit",
                    value: analytics.stats.activeTransit,
                    sub: "Picked up through out for delivery",
                    accent: "bg-[#C87D28] text-white",
                  },
                  {
                    label: "Delivered",
                    value: analytics.stats.delivered,
                    sub: "Completed consignments",
                    accent: "bg-[#0F2942] text-[#C87D28]",
                  },
                  {
                    label: "Pending",
                    value: analytics.stats.pendingDispatch,
                    sub: `${analytics.stats.cancelled} cancelled`,
                    accent: "bg-[#F4F6F8] text-[#0F2942]",
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#0F2942]/65">
                        {card.label}
                      </p>
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold ${card.accent}`}
                      >
                        <Package className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                    <p className="font-heading mt-2 text-3xl font-extrabold text-[#0F2942]">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-[#0F2942]/65">{card.sub}</p>
                  </div>
                ))}
              </div>

              {/* Recent Bookings Table */}
              <section className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-3 pb-4">
                  <h2 className="font-heading text-lg font-bold text-[#0F2942]">
                    Recent Bookings
                  </h2>
                  <button
                    type="button"
                    onClick={() => switchSection("bookings")}
                    className="text-xs font-semibold text-[#C87D28] hover:underline"
                  >
                    View All →
                  </button>
                </div>

                {bookings.length === 0 ? (
                  <p className="rounded-lg bg-[#F4F6F8] p-6 text-center text-sm text-[#0F2942]/70">
                    No bookings recorded yet. Shipments submitted from the website appear here in
                    real time.
                  </p>
                ) : (
                  <>
                    {/* Desktop Table */}
                    <div
                      tabIndex={0}
                      role="region"
                      aria-label="Recent bookings table"
                      className="hidden overflow-x-auto md:block"
                    >
                      <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                        <caption className="visually-hidden">Recent shipment bookings</caption>
                        <thead>
                          <tr className="border-b border-[#0F2942]/10 text-xs font-bold uppercase tracking-wide text-[#0F2942]/65">
                            <th scope="col" className="py-3 pr-3">Booking ID</th>
                            <th scope="col" className="py-3 px-3">From</th>
                            <th scope="col" className="py-3 px-3">To</th>
                            <th scope="col" className="py-3 px-3">Pickup Date</th>
                            <th scope="col" className="py-3 px-3">Status</th>
                            <th scope="col" className="py-3 pl-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#0F2942]/8">
                          {bookings.slice(0, 5).map((b) => (
                            <tr key={b.referenceNo} className="hover:bg-[#F4F6F8]/60">
                              <td className="py-3 pr-3 font-heading font-bold text-[#0F2942]">
                                {b.referenceNo}
                              </td>
                              <td className="py-3 px-3 text-[#0F2942]">{b.pickupCity}</td>
                              <td className="py-3 px-3 text-[#0F2942]">{b.deliveryCity}</td>
                              <td className="py-3 px-3 text-[#0F2942]/80">{b.pickupDate}</td>
                              <td className="py-3 px-3">
                                <StatusBadge status={b.currentStatus} />
                              </td>
                              <td className="py-3 pl-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => openBookingModal(b, "view")}
                                  className="rounded-md bg-[#F4F6F8] px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#0F2942] hover:text-white"
                                >
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Stacked Cards */}
                    <div className="space-y-3 md:hidden">
                      {bookings.slice(0, 5).map((b) => (
                        <div
                          key={b.referenceNo}
                          className="rounded-lg border border-[#0F2942]/10 bg-[#F4F6F8] p-4 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-heading text-sm font-bold text-[#0F2942]">
                              {b.referenceNo}
                            </span>
                            <StatusBadge status={b.currentStatus} />
                          </div>
                          <p className="text-xs font-semibold text-[#0F2942]">
                            {b.pickupCity} → {b.deliveryCity}
                          </p>
                          <div className="flex items-center justify-between text-xs text-[#0F2942]/70">
                            <span>Pickup: {b.pickupDate}</span>
                            <button
                              type="button"
                              onClick={() => openBookingModal(b, "view")}
                              className="font-semibold text-[#C87D28]"
                            >
                              Manage →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </section>

              {/* Charts Overview Row matching Mockup #3 */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-6 shadow-sm">
                  <h2 className="font-heading text-base font-bold text-[#0F2942]">
                    Booking Status Overview
                  </h2>
                  <p className="mt-0.5 text-xs text-[#0F2942]/65">
                    Calculated directly from live SQLite shipment records
                  </p>
                  <div className="mt-5">
                    <StatusDonutChart stats={analytics.stats} />
                  </div>
                </section>

                <section className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-6 shadow-sm">
                  <h2 className="font-heading text-base font-bold text-[#0F2942]">
                    Volume & Service Mix
                  </h2>
                  <p className="mt-0.5 text-xs text-[#0F2942]/65">
                    Daily dispatch bookings and cargo tonnage by service type
                  </p>
                  <div className="mt-5">
                    <ShipmentTrendChart
                      trend={analytics.recentTrend}
                      byType={analytics.byShipmentType}
                    />
                  </div>
                </section>
              </div>
            </>
          )}

          {/* SECTION 2: FULL BOOKINGS MANAGEMENT WITH FILTERS, SORTING, PAGINATION */}
          {section === "bookings" && (
            <section className="space-y-4">
              {/* Filter Bar */}
              <div className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-4 shadow-sm space-y-3">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
                  <div className="relative lg:col-span-2">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0F2942]/45"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      aria-label="Search booking ID, customer, or city"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Search Booking ID, customer, city, phone..."
                      className="cartex-field-control pl-10"
                    />
                  </div>

                  <select
                    aria-label="Filter by shipment status"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(1);
                    }}
                    className="cartex-field-control"
                  >
                    <option value="ALL">All Statuses</option>
                    {Object.entries(STATUS_LABELS)
                      .filter(([code]) => code !== "BOOKING_RECEIVED")
                      .map(([code, label]) => (
                        <option key={code} value={code}>
                          {label}
                        </option>
                      ))}
                  </select>

                  <select
                    aria-label="Filter by shipment type"
                    value={typeFilter}
                    onChange={(e) => {
                      setTypeFilter(e.target.value);
                      setPage(1);
                    }}
                    className="cartex-field-control"
                  >
                    <option value="ALL">All Service Types</option>
                    {SERVICES.map((svc) => (
                      <option key={svc.code} value={svc.code}>
                        {svc.title}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      aria-label="Pickup date from"
                      value={dateFrom}
                      onChange={(e) => {
                        setDateFrom(e.target.value);
                        setPage(1);
                      }}
                      className="cartex-field-control text-xs"
                    />
                    <input
                      type="date"
                      aria-label="Pickup date to"
                      value={dateTo}
                      onChange={(e) => {
                        setDateTo(e.target.value);
                        setPage(1);
                      }}
                      className="cartex-field-control text-xs"
                    />
                  </div>
                </div>

                {hasActiveFilters && (
                  <div className="flex items-center justify-between border-t border-[#0F2942]/10 pt-2.5 text-xs">
                    <span className="font-medium text-[#0F2942]/75">
                      Showing {totalCount} matching booking(s)
                    </span>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="font-semibold text-[#C87D28] hover:underline"
                    >
                      Clear Filters
                    </button>
                  </div>
                )}
              </div>

              {/* Table + Mobile Cards */}
              {bookings.length === 0 ? (
                <div className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-10 text-center">
                  <Truck className="mx-auto h-10 w-10 text-[#0F2942]/35" aria-hidden="true" />
                  <p className="font-heading mt-3 text-lg font-bold text-[#0F2942]">
                    No Matching Bookings
                  </p>
                  <p className="mt-1 text-sm text-[#0F2942]/70">
                    {hasActiveFilters
                      ? "Try adjusting or clearing your filter criteria."
                      : "Bookings created on the public portal will appear here."}
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop Sortable Table */}
                  <div
                    tabIndex={0}
                    role="region"
                    aria-labelledby={`${uid}-bookings-cap`}
                    className="hidden overflow-x-auto rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] shadow-sm md:block"
                  >
                    <table className="w-full min-w-[960px] border-collapse text-left text-sm">
                      <caption id={`${uid}-bookings-cap`} className="visually-hidden">
                        Full shipment booking management table
                      </caption>
                      <thead>
                        <tr className="border-b border-[#0F2942]/12 bg-[#F4F6F8] text-xs font-bold uppercase tracking-wider text-[#0F2942]">
                          <th
                            scope="col"
                            aria-sort={
                              sortBy === "reference_no"
                                ? sortDir === "asc"
                                  ? "ascending"
                                  : "descending"
                                : undefined
                            }
                            className="p-0"
                          >
                            <button
                              type="button"
                              aria-describedby={`${uid}-sort-hint`}
                              onClick={() => handleSortToggle("reference_no", "Booking ID")}
                              className="flex w-full items-center gap-1.5 px-4 py-3.5 text-left uppercase"
                            >
                              <span>Booking ID</span>
                              {renderSortIcon("reference_no")}
                            </button>
                          </th>
                          <th
                            scope="col"
                            aria-sort={
                              sortBy === "customer_name"
                                ? sortDir === "asc"
                                  ? "ascending"
                                  : "descending"
                                : undefined
                            }
                            className="p-0"
                          >
                            <button
                              type="button"
                              aria-describedby={`${uid}-sort-hint`}
                              onClick={() => handleSortToggle("customer_name", "Customer")}
                              className="flex w-full items-center gap-1.5 px-4 py-3.5 text-left uppercase"
                            >
                              <span>Customer</span>
                              {renderSortIcon("customer_name")}
                            </button>
                          </th>
                          <th scope="col" className="px-4 py-3.5">Pickup Location</th>
                          <th scope="col" className="px-4 py-3.5">Delivery Location</th>
                          <th
                            scope="col"
                            aria-sort={
                              sortBy === "created_at"
                                ? sortDir === "asc"
                                  ? "ascending"
                                  : "descending"
                                : undefined
                            }
                            className="p-0"
                          >
                            <button
                              type="button"
                              aria-describedby={`${uid}-sort-hint`}
                              onClick={() => handleSortToggle("created_at", "Booking Date")}
                              className="flex w-full items-center gap-1.5 px-4 py-3.5 text-left uppercase"
                            >
                              <span>Booked</span>
                              {renderSortIcon("created_at")}
                            </button>
                          </th>
                          <th
                            scope="col"
                            aria-sort={
                              sortBy === "pickup_date"
                                ? sortDir === "asc"
                                  ? "ascending"
                                  : "descending"
                                : undefined
                            }
                            className="p-0"
                          >
                            <button
                              type="button"
                              aria-describedby={`${uid}-sort-hint`}
                              onClick={() => handleSortToggle("pickup_date", "Pickup Date")}
                              className="flex w-full items-center gap-1.5 px-4 py-3.5 text-left uppercase"
                            >
                              <span>Pickup</span>
                              {renderSortIcon("pickup_date")}
                            </button>
                          </th>
                          <th scope="col" className="px-4 py-3.5">Type</th>
                          <th
                            scope="col"
                            aria-sort={
                              sortBy === "current_status"
                                ? sortDir === "asc"
                                  ? "ascending"
                                  : "descending"
                                : undefined
                            }
                            className="p-0"
                          >
                            <button
                              type="button"
                              aria-describedby={`${uid}-sort-hint`}
                              onClick={() => handleSortToggle("current_status", "Current Status")}
                              className="flex w-full items-center gap-1.5 px-4 py-3.5 text-left uppercase"
                            >
                              <span>Status</span>
                              {renderSortIcon("current_status")}
                            </button>
                          </th>
                          <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#0F2942]/10">
                        {bookings.map((b) => (
                          <tr key={b.referenceNo} className="hover:bg-[#F4F6F8]/60">
                            <td className="px-4 py-3.5 font-heading font-bold text-[#0F2942]">
                              {b.referenceNo}
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-semibold text-[#0F2942]">{b.customerName}</p>
                              <p className="text-xs text-[#0F2942]/65">{b.contactPhone}</p>
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium text-[#0F2942]">
                              {b.pickupCity}
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium text-[#0F2942]">
                              {b.deliveryCity}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-[#0F2942]/75">
                              {formatShortDate(b.createdAt)}
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium text-[#0F2942]">
                              {b.pickupDate}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-[#0F2942]/80">
                              {b.shipmentType}
                            </td>
                            <td className="px-4 py-3.5">
                              <StatusBadge status={b.currentStatus} />
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openBookingModal(b, "view")}
                                  className="min-h-9 rounded-md border border-[#0F2942]/20 px-2.5 py-1 text-xs font-semibold text-[#0F2942] hover:bg-[#F4F6F8]"
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openBookingModal(b, "status")}
                                  className="min-h-9 rounded-md bg-[#C87D28] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#B36C1D]"
                                >
                                  Status
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openBookingModal(b, "edit")}
                                  className="min-h-9 rounded-md bg-[#0F2942] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#0F2942]/90"
                                >
                                  Edit
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Booking Cards */}
                  <div className="space-y-3 md:hidden">
                    {bookings.map((b) => (
                      <article
                        key={b.referenceNo}
                        className="rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] p-4 shadow-sm space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-heading text-sm font-bold text-[#0F2942]">
                              {b.referenceNo}
                            </p>
                            <p className="text-xs text-[#0F2942]/70">
                              {b.customerName} · {b.shipmentType}
                            </p>
                          </div>
                          <StatusBadge status={b.currentStatus} />
                        </div>

                        <div className="rounded-lg bg-[#F4F6F8] p-3 text-xs space-y-1">
                          <p className="font-semibold text-[#0F2942]">
                            {b.pickupCity} → {b.deliveryCity}
                          </p>
                          <p className="text-[#0F2942]/70">
                            Pickup: {b.pickupDate} · {b.weightKg} kg
                          </p>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => openBookingModal(b, "view")}
                            className="min-h-11 rounded-lg border border-[#0F2942]/20 text-xs font-semibold text-[#0F2942]"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => openBookingModal(b, "status")}
                            className="min-h-11 rounded-lg bg-[#C87D28] text-xs font-semibold text-white"
                          >
                            Update
                          </button>
                          <button
                            type="button"
                            onClick={() => openBookingModal(b, "edit")}
                            className="min-h-11 rounded-lg bg-[#0F2942] text-xs font-semibold text-white"
                          >
                            Edit
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>

                  {/* Pagination Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] px-4 py-3 text-xs">
                    <div className="flex items-center gap-2 text-[#0F2942]/75">
                      <span>
                        Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalCount}{" "}
                        total)
                      </span>
                      <select
                        aria-label="Bookings per page"
                        value={pageSize}
                        onChange={(e) => {
                          setPageSize(Number(e.target.value));
                          setPage(1);
                        }}
                        className="rounded border border-[#0F2942]/20 bg-[#F4F6F8] px-2 py-1 font-semibold text-[#0F2942]"
                      >
                        <option value={10}>10 / page</option>
                        <option value={20}>20 / page</option>
                        <option value={50}>50 / page</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#0F2942]/15 px-3 py-1.5 font-semibold text-[#0F2942] hover:bg-[#F4F6F8] disabled:opacity-45"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Previous</span>
                      </button>
                      <button
                        type="button"
                        disabled={page >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#0F2942]/15 px-3 py-1.5 font-semibold text-[#0F2942] hover:bg-[#F4F6F8] disabled:opacity-45"
                      >
                        <span>Next</span>
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </section>
          )}

          {/* SECTION 3: SHIPMENT TRACKING DISPATCH CONSOLE */}
          {section === "tracking" && (
            <section className="space-y-4">
              <div className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-5 shadow-sm">
                <h2 className="font-heading text-lg font-bold text-[#0F2942]">
                  Active Consignment Tracking Queue
                </h2>
                <p className="mt-1 text-xs text-[#0F2942]/70">
                  Append verified dispatch, hub check-in, and delivery milestones for active
                  shipments. Every update appends to immutable history and appears immediately on{" "}
                  <Link href="/track" className="font-semibold text-[#C87D28] underline">
                    /track
                  </Link>
                  .
                </p>

                <div className="mt-4 relative max-w-md">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0F2942]/45"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    aria-label="Filter active tracking queue"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by reference number or city..."
                    className="cartex-field-control pl-10"
                  />
                </div>
              </div>

              {activeShipmentsQueue.length === 0 ? (
                <div className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-10 text-center text-sm text-[#0F2942]/70">
                  No active in-progress shipments match the current filter.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {activeShipmentsQueue.map((b) => {
                    const lastEvt = b.events[b.events.length - 1];
                    return (
                      <article
                        key={b.referenceNo}
                        className="flex flex-col justify-between rounded-xl border border-[#0F2942]/12 bg-[#FFFFFF] p-5 shadow-sm"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-heading text-base font-bold text-[#0F2942]">
                              {b.referenceNo}
                            </span>
                            <StatusBadge status={b.currentStatus} />
                          </div>
                          <p className="mt-2 text-sm font-semibold text-[#0F2942]">
                            {b.pickupCity} → {b.deliveryCity}
                          </p>
                          <p className="mt-0.5 text-xs text-[#0F2942]/70">
                            {SHIPMENT_TYPE_LABELS[b.shipmentType]} · Pickup: {b.pickupDate}
                          </p>
                          {lastEvt && (
                            <div className="mt-3 rounded-lg bg-[#F4F6F8] p-3 text-xs text-[#0F2942]/80">
                              <p className="font-semibold text-[#0F2942]">
                                Latest Checkpoint: {lastEvt.location}
                              </p>
                              <p className="mt-0.5">{lastEvt.notes}</p>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#0F2942]/10 pt-3">
                          <Link
                            href={`/track?ref=${encodeURIComponent(b.referenceNo)}`}
                            className="text-xs font-semibold text-[#0F2942] hover:text-[#C87D28]"
                          >
                            View Public Timeline →
                          </Link>
                          <button
                            type="button"
                            onClick={() => openBookingModal(b, "status")}
                            className="inline-flex min-h-10 items-center rounded-lg bg-[#C87D28] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B36C1D]"
                          >
                            Add Tracking Update
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* SECTION 4: CUSTOMERS DIRECTORY */}
          {section === "customers" && (
            <section className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-5 shadow-sm sm:p-6">
              <h2 className="font-heading text-lg font-bold text-[#0F2942]">
                Customer Accounts ({customers.length})
              </h2>
              <p className="mt-1 text-xs text-[#0F2942]/70">
                Derived directly from submitted bookings in SQLite.
              </p>

              {customers.length === 0 ? (
                <p className="mt-4 rounded-lg bg-[#F4F6F8] p-6 text-center text-sm text-[#0F2942]/70">
                  No customer records yet.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                    <caption className="visually-hidden">Customer summary list</caption>
                    <thead>
                      <tr className="border-b border-[#0F2942]/12 bg-[#F4F6F8] text-xs font-bold uppercase text-[#0F2942]">
                        <th scope="col" className="px-4 py-3">Customer / Company</th>
                        <th scope="col" className="px-4 py-3">Contact</th>
                        <th scope="col" className="px-4 py-3">Bookings</th>
                        <th scope="col" className="px-4 py-3">Total Weight</th>
                        <th scope="col" className="px-4 py-3">Latest Route</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0F2942]/10">
                      {customers.map((c) => (
                        <tr key={`${c.contactEmail}-${c.customerName}`}>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-[#0F2942]">{c.customerName}</p>
                            {c.companyName && (
                              <p className="text-xs text-[#0F2942]/65">{c.companyName}</p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-[#0F2942]/80">
                            <p>{c.contactPhone}</p>
                            <p>{c.contactEmail}</p>
                          </td>
                          <td className="px-4 py-3 font-heading font-bold text-[#0F2942]">
                            {c.bookingCount}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-[#0F2942]">
                            {c.totalWeightKg} kg
                          </td>
                          <td className="px-4 py-3 text-xs text-[#0F2942]/80">
                            <p className="font-medium text-[#0F2942]">{c.latestRoute}</p>
                            <p className="text-[11px] text-[#0F2942]/60">{c.latestBookingRef}</p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* SECTION 5: REPORTS & INQUIRIES */}
          {section === "reports" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-6 shadow-sm">
                  <h2 className="font-heading text-base font-bold text-[#0F2942]">
                    Status Breakdown
                  </h2>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    {analytics.byStatus.map((row) => (
                      <li
                        key={row.status}
                        className="flex items-center justify-between rounded-lg bg-[#F4F6F8] px-3.5 py-2.5"
                      >
                        <StatusBadge status={row.status} />
                        <span className="font-heading font-bold text-[#0F2942]">{row.count}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-6 shadow-sm">
                  <h2 className="font-heading text-base font-bold text-[#0F2942]">
                    Top Freight Corridors
                  </h2>
                  {analytics.topCorridors.length === 0 ? (
                    <p className="mt-4 rounded-lg bg-[#F4F6F8] p-6 text-center text-xs text-[#0F2942]/70">
                      Corridor utilization metrics will populate as bookings arrive.
                    </p>
                  ) : (
                    <ul className="mt-4 space-y-2.5 text-sm">
                      {analytics.topCorridors.map((c) => (
                        <li
                          key={c.route}
                          className="flex items-center justify-between rounded-lg bg-[#F4F6F8] px-4 py-3"
                        >
                          <span className="font-semibold text-[#0F2942]">{c.route}</span>
                          <span className="font-heading font-bold text-[#C87D28]">
                            {c.count} shipment(s)
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>

              <section className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-6 shadow-sm">
                <h2 className="font-heading text-base font-bold text-[#0F2942]">
                  Corporate Contact Inquiries ({inquiries.length})
                </h2>
                {inquiries.length === 0 ? (
                  <p className="mt-4 rounded-lg bg-[#F4F6F8] p-6 text-center text-xs text-[#0F2942]/70">
                    No contact inquiries received yet.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {inquiries.map((inq) => (
                      <article
                        key={inq.referenceNo}
                        className="rounded-lg border border-[#0F2942]/10 bg-[#F4F6F8] p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="font-heading text-sm font-bold text-[#0F2942]">
                              {inq.referenceNo} · {inq.subject}
                            </p>
                            <p className="text-xs text-[#0F2942]/70">
                              {inq.name} {inq.company ? `(${inq.company})` : ""} · {inq.email} ·{" "}
                              {inq.phone}
                            </p>
                          </div>
                          <select
                            aria-label={`Status for inquiry ${inq.referenceNo}`}
                            value={inq.status}
                            onChange={(e) =>
                              void handleInquiryStatusChange(
                                inq.referenceNo,
                                e.target.value as ContactInquiryRecord["status"]
                              )
                            }
                            className="rounded-md border border-[#0F2942]/20 bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-semibold text-[#0F2942]"
                          >
                            <option value="NEW">New</option>
                            <option value="IN_REVIEW">In Review</option>
                            <option value="RESOLVED">Resolved</option>
                          </select>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#0F2942]/85">
                          {inq.message}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* SECTION 6: SETTINGS */}
          {section === "settings" && (
            <section className="rounded-xl border border-[#0F2942]/10 bg-[#FFFFFF] p-6 shadow-sm space-y-5">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-[#C87D28]" aria-hidden="true" />
                <div>
                  <h2 className="font-heading text-lg font-bold text-[#0F2942]">
                    System & Corporate Configuration
                  </h2>
                  <p className="text-xs text-[#0F2942]/70">
                    Security posture and editable company profile overview
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-[#F4F6F8] p-4">
                  <dt className="text-xs font-semibold uppercase text-[#0F2942]/65">
                    Active Session Operator
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#0F2942]">{username}</dd>
                  <dd className="mt-0.5 text-xs text-[#0F2942]/70">
                    HMAC-SHA256 HttpOnly Cookie Auth + Login Rate Limiting Active
                  </dd>
                </div>
                <div className="rounded-lg bg-[#F4F6F8] p-4">
                  <dt className="text-xs font-semibold uppercase text-[#0F2942]/65">
                    Database Engine
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#0F2942]">
                    SQLite (node:sqlite WAL Mode)
                  </dd>
                  <dd className="mt-0.5 text-xs text-[#0F2942]/70">
                    Persistent atomic booking & tracking event history enabled
                  </dd>
                </div>
                <div className="rounded-lg bg-[#F4F6F8] p-4 sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase text-[#0F2942]/65">
                    Editable Company Placeholders (src/config/company.ts)
                  </dt>
                  <dd className="mt-1 text-xs text-[#0F2942]/80 space-y-1">
                    <p>Phone: {COMPANY_CONFIG.contact.phoneDisplay}</p>
                    <p>Email: {COMPANY_CONFIG.contact.emailDisplay}</p>
                    <p>Head Office: {COMPANY_CONFIG.contact.headOfficeDisplay}</p>
                  </dd>
                </div>
              </dl>
            </section>
          )}
        </main>
      </div>

      {/* Mobile Bottom Quick Nav matching Mockup #3 */}
      <nav
        aria-label="Mobile admin navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#0F2942]/12 bg-[#FFFFFF] lg:hidden"
      >
        <ul className="grid grid-cols-4">
          {[
            { id: "dashboard" as const, label: "Dashboard", icon: LayoutDashboard },
            { id: "bookings" as const, label: "Bookings", icon: ClipboardList },
            { id: "tracking" as const, label: "Track", icon: Truck },
            { id: "settings" as const, label: "Settings", icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => switchSection(item.id)}
                  className={`flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                    active ? "font-semibold text-[#C87D28]" : "text-[#0F2942]/75"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Mobile Modal Navigation Drawer using native <dialog> */}
      <dialog
        ref={mobileDrawerRef}
        aria-label="Admin navigation drawer"
        onClick={(e) => {
          if (e.target === mobileDrawerRef.current) mobileDrawerRef.current?.close();
        }}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-[#0F2942] p-0 text-white shadow-2xl backdrop:bg-[#0F2942]/55"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 p-4">
            <div className="rounded-md bg-[#FFFFFF] px-2.5 py-1.5">
              <Image
                src="/brand/cartex-logo-horizontal.png"
                alt="CARTEX"
                width={130}
                height={34}
                className="h-7 w-auto object-contain"
              />
            </div>
            <button
              type="button"
              onClick={() => mobileDrawerRef.current?.close()}
              aria-label="Close drawer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-white/10"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile drawer sections" className="flex-1 space-y-1 p-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchSection(item.id)}
                  className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-3.5 text-sm font-medium ${
                    active ? "bg-[#C87D28] font-semibold text-white" : "text-white/85"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-3 space-y-1">
            <Link
              href="/"
              className="flex min-h-11 items-center justify-between rounded-lg px-3.5 text-xs text-white/80 hover:bg-white/10"
            >
              <span>Public Website</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              <LogOut className="h-4 w-4 text-[#C87D28]" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </dialog>

      {/* Booking View / Status / Edit Dialog */}
      <AdminBookingDialog
        dialogRef={detailDialogRef}
        booking={selectedBooking}
        initialMode={dialogMode}
        onClose={closeBookingModal}
        onSuccess={handleModalSuccess}
      />
    </div>
  );
}
