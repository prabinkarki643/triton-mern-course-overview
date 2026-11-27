// src/app/(protected)/bookings/bookings-client.tsx
"use client";

// Cards, not a table. A passenger reads one booking at a time and wants the
// route and the time big; an operator scans forty and wants columns. Same
// data, different job, different component -- which is why the operator's
// list at /operator/bookings is a DataTable.
import Link from "next/link";
import { BookingCard, BookingCardSkeleton } from "@/components/booking/booking-card";
import { TablePagination } from "@/components/shared/table-pagination";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { useMyBookings } from "@/hooks/useBookings";
import { BOOKING_STATUSES } from "@/types/booking";
import type { BookingFilters } from "@/types/booking";
import { bookingStatusLabel } from "@/lib/status";
import { cn } from "@/lib/utils";

const NUMERIC_KEYS = ["page", "limit"] as const;

const STATUS_FILTER_LABELS: Record<string, string> = {
  all: "All bookings",
  ...bookingStatusLabel,
};

export default function BookingsClient() {
  const { filters, setFilter } = useUrlFilters<
    BookingFilters & Record<string, string | number | undefined>
  >(NUMERIC_KEYS, { page: 1, limit: 10 });

  const { data, isLoading, isFetching } = useMyBookings(filters);
  const bookings = data?.data ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My tickets</h1>
          <p className="text-muted-foreground text-sm">
            Every seat you have booked.
          </p>
        </div>

        <Field className="w-full sm:w-48">
          <FieldLabel htmlFor="status">Status</FieldLabel>
          <Select
            items={STATUS_FILTER_LABELS}
            value={filters.status ?? "all"}
            onValueChange={(value) =>
              setFilter("status", value === "all" ? undefined : (value ?? undefined))
            }
          >
            <SelectTrigger id="status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All bookings</SelectItem>
              {BOOKING_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {bookingStatusLabel[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <BookingCardSkeleton key={i} />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed py-16 text-center">
          <p className="font-medium">No tickets here</p>
          <p className="text-muted-foreground mt-1 text-sm">
            {filters.status
              ? "Try a different status filter."
              : "You have not booked anything yet."}
          </p>
          <Button
            className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90 mt-4"
            render={<Link href="/trips" />}
          >
            Find a bus
          </Button>
        </div>
      ) : (
        <>
          <div
            className={cn(
              "grid gap-3 transition-opacity sm:grid-cols-2",
              isFetching ? "opacity-60" : "opacity-100"
            )}
          >
            {bookings.map((booking) => (
              <BookingCard key={booking._id} booking={booking} />
            ))}
          </div>

          <TablePagination
            meta={data?.meta}
            onPageChange={(page) => setFilter("page", page)}
            onLimitChange={(limit) => setFilter("limit", limit)}
          />
        </>
      )}
    </div>
  );
}
