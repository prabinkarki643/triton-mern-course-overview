// src/components/dashboard/revenue-chart.tsx
"use client";

// Revenue per day, as a single-series area.
//
// Design notes worth keeping:
//   * ONE series, so NO legend. The card title already says what is
//     plotted; a legend box with one swatch just restates it.
//   * Revenue (rupees) and booking count are different scales, so they are
//     NOT plotted on two y-axes. A dual-axis chart lets you imply any
//     correlation you like by rescaling. The count lives in the tooltip.
//   * 2px line, area fill at ~10% opacity, hairline SOLID gridlines on the
//     y-axis only. The data is the only loud thing.
//   * Axis and label text uses text tokens, never the series colour -- the
//     teal is legible as a mark and marginal as small text.
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNpr } from "@/lib/format";
import type { RevenuePoint } from "@/types/dashboard";

interface RevenueChartProps {
  data: RevenuePoint[] | undefined;
  isLoading?: boolean;
}

// "2026-11-27" -> "27 Nov"
function shortDay(date: string): string {
  const [, month, day] = date.split("-");
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${Number(day)} ${months[Number(month) - 1]}`;
}

interface TooltipPayloadItem {
  payload: RevenuePoint;
}

function RevenueTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload?.length) return null;

  const point = payload[0].payload;

  return (
    <div className="bg-popover text-popover-foreground rounded-lg border px-3 py-2 text-xs shadow-md">
      <p className="font-medium">{shortDay(point.date)}</p>
      <p className="mt-1 flex items-center gap-1.5">
        <span
          className="size-2 rounded-full"
          style={{ background: "var(--chart-1)" }}
          aria-hidden
        />
        {formatNpr(point.revenue)} paid
      </p>
      <p className="text-muted-foreground">
        {point.bookings} booking{point.bookings === 1 ? "" : "s"}
      </p>
    </div>
  );
}

export function RevenueChart({ data, isLoading }: RevenueChartProps) {
  if (isLoading) {
    return <Skeleton className="h-[260px] w-full" />;
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-muted-foreground flex h-[260px] items-center justify-center text-sm">
        No revenue to show yet.
      </div>
    );
  }

  const hasAnyRevenue = data.some((point) => point.revenue > 0);

  return (
    <div className="h-[260px] w-full">
      {!hasAnyRevenue && (
        <p className="text-muted-foreground mb-2 text-xs">
          Nothing paid in this period yet &mdash; the line sits on zero.
        </p>
      )}
      <ResponsiveContainer width="100%" height={hasAnyRevenue ? "100%" : "88%"}>
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.18} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          {/* Horizontal only, hairline, solid. Vertical gridlines on a time
              axis add ink without adding information. */}
          <CartesianGrid
            vertical={false}
            stroke="var(--chart-grid)"
            strokeWidth={1}
          />

          <XAxis
            dataKey="date"
            tickFormatter={shortDay}
            tickLine={false}
            axisLine={false}
            // Thin the ticks so 30 days of labels do not collide.
            interval="preserveStartEnd"
            minTickGap={28}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />

          <YAxis
            tickLine={false}
            axisLine={false}
            width={56}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            tickFormatter={(value: number) =>
              value >= 1000 ? `${value / 1000}k` : String(value)
            }
          />

          <Tooltip
            content={<RevenueTooltip />}
            cursor={{ stroke: "var(--chart-grid)", strokeWidth: 1 }}
          />

          <Area
            type="monotone"
            dataKey="revenue"
            stroke="var(--chart-1)"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            fill="url(#revenueFill)"
            // A dot per day would be 30 dots. The hover marker is enough.
            dot={false}
            activeDot={{
              r: 4,
              strokeWidth: 2,
              stroke: "var(--card)",
              fill: "var(--chart-1)",
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
