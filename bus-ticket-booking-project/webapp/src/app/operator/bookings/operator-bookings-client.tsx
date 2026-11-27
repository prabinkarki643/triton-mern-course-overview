// src/app/operator/bookings/operator-bookings-client.tsx
"use client";

import { DataTable } from "@/components/ui/data-table";
import { TablePagination } from "@/components/shared/table-pagination";
import { operatorBookingColumns } from "@/components/operator/operator-booking-columns";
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
import { useOperatorBookings } from "@/hooks/useBookings";
import { BOOKING_STATUSES, type BookingFilters } from "@/types/booking";
import { bookingStatusLabel } from "@/lib/status";

const NUMERIC_KEYS = ["page", "limit"] as const;

const STATUS_FILTER_LABELS: Record<string, string> = {
  all: "All bookings",
  ...bookingStatusLabel,
};

export default function OperatorBookingsClient() {
  const { filters, setFilter, resetFilters, hasActiveFilters } = useUrlFilters<
    BookingFilters & Record<string, string | number | undefined>
  >(NUMERIC_KEYS, { page: 1, limit: 10 });

  const { data, isLoading } = useOperatorBookings(filters);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Bookings</h1>
        <p className="text-muted-foreground text-sm">
          Every seat sold across your trips. Confirm, cancel or record cash.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <Field className="w-[180px]">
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

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Reset
          </Button>
        )}
      </div>

      <DataTable
        columns={operatorBookingColumns}
        data={data?.data ?? []}
        isLoading={isLoading}
        emptyMessage="No bookings yet."
        pageCount={data?.meta.totalPages ?? 1}
        pageIndex={(filters.page ?? 1) - 1}
        pageSize={filters.limit ?? 10}
      />

      <TablePagination
        meta={data?.meta}
        onPageChange={(page) => setFilter("page", page)}
        onLimitChange={(limit) => setFilter("limit", limit)}
      />
    </div>
  );
}
