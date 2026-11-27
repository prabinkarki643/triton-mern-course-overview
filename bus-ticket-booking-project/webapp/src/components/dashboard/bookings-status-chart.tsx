// src/components/dashboard/bookings-status-chart.tsx
"use client";

// Bookings by status.
//
// This plots STATUS, not series, so it uses the reserved status colours
// rather than the categorical palette -- a status colour must never
// impersonate "series 3".
//
// One of those colours (warning, for pending) sits below 3:1 on a light
// surface by design. The mitigation is that every bar carries a WORD and an
// ICON next to its count, so the colour is never the only thing saying
// which bar is which. That also makes it readable in print, in
// forced-colours mode, and to a colourblind reader.
//
// Three categories with a word each is also why this is a horizontal bar
// chart and not a pie: comparing three lengths against a shared baseline is
// easy; comparing three angles is not.
import {
  bookingStatusColorVar,
  bookingStatusIcon,
  bookingStatusLabel,
} from "@/lib/status";
import { Skeleton } from "@/components/ui/skeleton";
import type { BookingStatus } from "@/types/booking";

interface BookingsStatusChartProps {
  pending: number;
  confirmed: number;
  cancelled: number;
  isLoading?: boolean;
}

export function BookingsStatusChart({
  pending,
  confirmed,
  cancelled,
  isLoading,
}: BookingsStatusChartProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  const rows: { status: BookingStatus; count: number }[] = [
    { status: "confirmed", count: confirmed },
    { status: "pending", count: pending },
    { status: "cancelled", count: cancelled },
  ];

  const total = confirmed + pending + cancelled;

  if (total === 0) {
    return (
      <p className="text-muted-foreground py-8 text-center text-sm">
        No bookings yet.
      </p>
    );
  }

  // Bars are measured against the largest value, not the total -- the
  // question is "how do these three compare", not "what share of a whole".
  const max = Math.max(...rows.map((row) => row.count));

  return (
    <div className="space-y-4">
      {rows.map((row) => {
        const Icon = bookingStatusIcon[row.status];
        // Always leave a sliver visible, so a status with one booking does
        // not render as nothing at all.
        const widthPercent = max === 0 ? 0 : Math.max((row.count / max) * 100, 2);

        return (
          <div key={row.status}>
            <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
              {/* Icon + word: the identity channel that is not colour. */}
              <span className="flex items-center gap-1.5 font-medium">
                <Icon
                  className="size-4"
                  style={{ color: bookingStatusColorVar[row.status] }}
                  aria-hidden
                />
                {bookingStatusLabel[row.status]}
              </span>
              {/* tabular-nums so the three counts line up vertically. */}
              <span className="text-muted-foreground tabular-nums">
                {row.count}
                <span className="ml-1 text-xs">
                  ({total === 0 ? 0 : Math.round((row.count / total) * 100)}%)
                </span>
              </span>
            </div>

            {/* The track is one step off the surface; the bar is 10px with a
                4px rounded data-end and a square start at the baseline. */}
            <div
              className="bg-muted h-2.5 w-full overflow-hidden rounded-sm"
              role="img"
              aria-label={`${bookingStatusLabel[row.status]}: ${row.count} of ${total} bookings`}
            >
              <div
                className="h-full rounded-r-sm transition-[width] duration-500"
                style={{
                  width: `${widthPercent}%`,
                  background: bookingStatusColorVar[row.status],
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
