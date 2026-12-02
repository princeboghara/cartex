"use client";

import type { DashboardAnalytics } from "@/lib/db";

interface StatusDonutChartProps {
  stats: DashboardAnalytics["stats"];
}

export function StatusDonutChart({ stats }: StatusDonutChartProps) {
  const total = stats.totalBookings;
  const segments = [
    { label: "Delivered", value: stats.delivered, color: "#0F2942" },
    { label: "In Transit", value: stats.activeTransit, color: "#C87D28" },
    { label: "Pending", value: stats.pendingDispatch, color: "#64748B" },
    { label: "Cancelled", value: stats.cancelled, color: "#CBD5E1" },
  ].filter((s) => s.value > 0);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  // Precompute stroke offsets cleanly without mutating during render
  const arcData = segments.reduce<
    { label: string; value: number; color: string; dash: number; offset: number; pct: number }[]
  >((acc, seg) => {
    const prevSum = acc.reduce((sum, item) => sum + item.dash, 0);
    const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
    const dash = total > 0 ? (seg.value / total) * circumference : 0;
    acc.push({
      ...seg,
      pct,
      dash,
      offset: -prevSum,
    });
    return acc;
  }, []);

  if (total === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-lg bg-[#F4F6F8] p-4 text-center text-xs text-[#0F2942]/65">
        Booking status distribution will appear automatically once shipments are created.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-36 w-36 shrink-0">
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`Booking status distribution across ${total} total shipments`}
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#F4F6F8"
            strokeWidth="14"
          />
          {arcData.map((seg) => (
            <circle
              key={seg.label}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="14"
              strokeDasharray={`${seg.dash} ${circumference}`}
              strokeDashoffset={seg.offset}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-heading text-xl font-extrabold text-[#0F2942]">{total}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#0F2942]/60">
            Total
          </span>
        </div>
      </div>

      <ul className="w-full space-y-2 text-xs">
        {[
          { label: "Delivered", value: stats.delivered, color: "#0F2942" },
          { label: "In Transit", value: stats.activeTransit, color: "#C87D28" },
          { label: "Pending", value: stats.pendingDispatch, color: "#64748B" },
          { label: "Cancelled", value: stats.cancelled, color: "#CBD5E1" },
        ].map((item) => {
          const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <li key={item.label} className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 font-medium text-[#0F2942]">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                {item.label}
              </span>
              <span className="font-semibold text-[#0F2942]">
                {item.value} <span className="text-[#0F2942]/55">({pct}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

interface ShipmentTrendChartProps {
  trend: DashboardAnalytics["recentTrend"];
  byType: DashboardAnalytics["byShipmentType"];
}

export function ShipmentTrendChart({ trend, byType }: ShipmentTrendChartProps) {
  if (trend.length === 0 && byType.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-lg bg-[#F4F6F8] p-4 text-center text-xs text-[#0F2942]/65">
        Daily volume and service utilization metrics populate from live database records.
      </div>
    );
  }

  const maxCount = Math.max(1, ...trend.map((d) => d.count));

  return (
    <div className="space-y-4">
      {trend.length > 0 && (
        <div className="rounded-lg bg-[#F4F6F8] p-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#0F2942]/65">
            Bookings Recorded by Date
          </p>
          <div
            className="flex h-24 items-end gap-2"
            role="img"
            aria-label="Daily shipment bookings bar chart"
          >
            {trend.map((pt) => {
              const heightPct = Math.max(12, Math.round((pt.count / maxCount) * 100));
              return (
                <div
                  key={pt.date}
                  className="flex flex-1 flex-col items-center justify-end gap-1"
                >
                  <span className="text-[10px] font-bold text-[#0F2942]">{pt.count}</span>
                  <div
                    className="w-full max-w-8 rounded-t bg-[#0F2942] transition-all"
                    style={{ height: `${heightPct}%` }}
                    title={`${pt.date}: ${pt.count} booking(s)`}
                  />
                  <span className="truncate text-[10px] text-[#0F2942]/65">
                    {pt.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {byType.length > 0 && (
        <ul className="space-y-2 text-xs">
          {byType.slice(0, 3).map((t) => (
            <li key={t.shipmentType} className="flex items-center justify-between gap-2">
              <span className="font-medium text-[#0F2942]">{t.label}</span>
              <span className="font-semibold text-[#0F2942]">
                {t.count} <span className="text-[#0F2942]/60">({t.totalWeightKg} kg)</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
