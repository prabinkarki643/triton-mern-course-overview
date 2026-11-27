// src/components/shared/table-pagination.tsx
"use client";

// One pagination control for every table and card grid in the app. The
// reference project has three near-identical copies of this.
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PaginationMeta } from "@/types/user";

interface TablePaginationProps {
  meta?: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  pageSizes?: number[];
}

export function TablePagination({
  meta,
  onPageChange,
  onLimitChange,
  pageSizes = [10, 20, 50],
}: TablePaginationProps) {
  if (!meta || meta.total === 0) return null;

  const firstRow = (meta.page - 1) * meta.limit + 1;
  const lastRow = Math.min(meta.page * meta.limit, meta.total);

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-3 sm:flex-row">
      <p className="text-muted-foreground text-sm">
        Showing {firstRow}&ndash;{lastRow} of {meta.total}
      </p>

      <div className="flex items-center gap-2">
        {onLimitChange && (
          <Select
            items={Object.fromEntries(
              pageSizes.map((size) => [String(size), `${size} / page`])
            )}
            value={String(meta.limit)}
            onValueChange={(value) => onLimitChange(Number(value))}
          >
            <SelectTrigger size="sm" className="w-[110px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizes.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size} / page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onPageChange(1)}
            disabled={!meta.hasPrevPage}
            aria-label="First page"
          >
            <ChevronsLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onPageChange(meta.page - 1)}
            disabled={!meta.hasPrevPage}
            aria-label="Previous page"
          >
            <ChevronLeft />
          </Button>

          <span className="px-2 text-sm font-medium">
            {meta.page} / {meta.totalPages}
          </span>

          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onPageChange(meta.page + 1)}
            disabled={!meta.hasNextPage}
            aria-label="Next page"
          >
            <ChevronRight />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onPageChange(meta.totalPages)}
            disabled={!meta.hasNextPage}
            aria-label="Last page"
          >
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
