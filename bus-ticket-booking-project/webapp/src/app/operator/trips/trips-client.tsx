// src/app/operator/trips/trips-client.tsx
"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { TablePagination } from "@/components/shared/table-pagination";
import { tripColumns } from "@/components/operator/trip-columns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { useMyTrips } from "@/hooks/useTrips";
import { TRIP_STATUSES, TRIP_STATUS_LABELS, type TripFilters } from "@/types/trip";

const NUMERIC_KEYS = ["page", "limit"] as const;

const TRIP_STATUS_FILTER_LABELS: Record<string, string> = {
  all: "All statuses",
  ...TRIP_STATUS_LABELS,
};

export default function TripsClient() {
  const { filters, setFilter, resetFilters, hasActiveFilters } = useUrlFilters<
    TripFilters & Record<string, string | number | undefined>
  >(NUMERIC_KEYS, { page: 1, limit: 10 });

  const { data, isLoading } = useMyTrips(filters);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Trips</h1>
          <p className="text-muted-foreground text-sm">
            Every departure you have scheduled, and how full it is.
          </p>
        </div>
        <Button
          className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
          render={<Link href="/operator/trips/new" />}
        >
          <Plus className="size-4" />
          Schedule a trip
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <Field className="w-[160px]">
          <FieldLabel htmlFor="date">Date</FieldLabel>
          <Input
            id="date"
            type="date"
            value={filters.date ?? ""}
            onChange={(event) =>
              setFilter("date", event.target.value || undefined)
            }
          />
        </Field>

        <Field className="w-[160px]">
          <FieldLabel htmlFor="status">Status</FieldLabel>
          <Select
            items={TRIP_STATUS_FILTER_LABELS}
            value={filters.status ?? "all"}
            onValueChange={(value) =>
              setFilter("status", value === "all" ? undefined : (value ?? undefined))
            }
          >
            <SelectTrigger id="status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {TRIP_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {TRIP_STATUS_LABELS[status]}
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
        columns={tripColumns}
        data={data?.data ?? []}
        isLoading={isLoading}
        emptyMessage="No trips scheduled yet."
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
