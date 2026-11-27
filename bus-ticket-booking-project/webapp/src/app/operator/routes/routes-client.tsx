// src/app/operator/routes/routes-client.tsx
"use client";

// The orchestrator pattern: a filter hook for URL state, a query hook for
// the data, a columns file for the table shape, and a pagination component.
// The page itself holds no logic.
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { TablePagination } from "@/components/shared/table-pagination";
import { routeColumns } from "@/components/operator/route-columns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { useMyRoutes } from "@/hooks/useRoutes";
import type { RouteFilters } from "@/types/route";

const NUMERIC_KEYS = ["page", "limit"] as const;

export default function RoutesClient() {
  const { filters, setFilter } = useUrlFilters<
    RouteFilters & Record<string, string | number | undefined>
  >(NUMERIC_KEYS, { page: 1, limit: 10 });

  const { data, isLoading } = useMyRoutes(filters);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Routes</h1>
          <p className="text-muted-foreground text-sm">
            The journeys you run. Trips are scheduled against these.
          </p>
        </div>
        <Button
          className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
          render={<Link href="/operator/routes/new" />}
        >
          <Plus className="size-4" />
          Add a route
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
        <Input
          placeholder="Search by place"
          className="pl-8"
          value={filters.search ?? ""}
          onChange={(event) =>
            setFilter("search", event.target.value || undefined)
          }
        />
      </div>

      <DataTable
        columns={routeColumns}
        data={data?.data ?? []}
        isLoading={isLoading}
        emptyMessage="No routes yet. Add one to get started."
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
