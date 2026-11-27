// src/app/operator/buses/buses-client.tsx
"use client";

import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { TablePagination } from "@/components/shared/table-pagination";
import { busColumns } from "@/components/operator/bus-columns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { useMyBuses } from "@/hooks/useBuses";
import { BUS_TYPES, BUS_TYPE_LABELS, type BusFilters } from "@/types/bus";

const NUMERIC_KEYS = ["page", "limit"] as const;

const BUS_TYPE_FILTER_LABELS: Record<string, string> = {
  all: "All types",
  ...BUS_TYPE_LABELS,
};

export default function BusesClient() {
  const { filters, setFilter } = useUrlFilters<
    BusFilters & Record<string, string | number | undefined>
  >(NUMERIC_KEYS, { page: 1, limit: 10 });

  const { data, isLoading } = useMyBuses(filters);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Buses</h1>
          <p className="text-muted-foreground text-sm">
            Your fleet and how each coach is laid out.
          </p>
        </div>
        <Button
          className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
          render={<Link href="/operator/buses/new" />}
        >
          <Plus className="size-4" />
          Add a bus
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative max-w-sm flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            placeholder="Search by number plate"
            className="pl-8"
            value={filters.search ?? ""}
            onChange={(event) =>
              setFilter("search", event.target.value || undefined)
            }
          />
        </div>

        <Select
          items={BUS_TYPE_FILTER_LABELS}
          value={filters.busType ?? "all"}
          onValueChange={(value) =>
            setFilter("busType", value === "all" ? undefined : (value ?? undefined))
          }
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {BUS_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {BUS_TYPE_LABELS[type]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={busColumns}
        data={data?.data ?? []}
        isLoading={isLoading}
        emptyMessage="No buses yet. Add your first coach."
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
