// src/app/(public)/trips/trips-client.tsx
"use client";

import { Suspense } from "react";
import Image from "next/image";
import { SlidersHorizontal, X } from "lucide-react";
import { TripSearchForm } from "@/components/trips/trip-search-form";
import { TripCard, TripCardSkeleton } from "@/components/trips/trip-card";
import { TablePagination } from "@/components/shared/table-pagination";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { useTripSearch } from "@/hooks/useTrips";
import { BUS_TYPES, BUS_TYPE_LABELS } from "@/types/bus";
import type { TripFilters } from "@/types/trip";
import { cn } from "@/lib/utils";

// Which params are numbers, so the hook coerces them out of the URL.
const NUMERIC_KEYS = ["page", "limit", "minFare", "maxFare"] as const;

// base-ui's <Select.Value> renders the raw value unless the root is handed
// an items map, so every Select in this project gets one.
const BUS_TYPE_FILTER_LABELS: Record<string, string> = {
  any: "Any type",
  ...BUS_TYPE_LABELS,
};

const SORT_LABELS: Record<string, string> = {
  departure_asc: "Earliest first",
  departure_desc: "Latest first",
  fare_asc: "Cheapest first",
  fare_desc: "Most expensive first",
};

export default function TripsClient() {
  const { filters, setFilter, resetFilters, hasActiveFilters } =
    useUrlFilters<TripFilters & Record<string, string | number | undefined>>(
      NUMERIC_KEYS,
      { page: 1, limit: 10 }
    );

  const { data, isLoading, isFetching } = useTripSearch(filters);

  const trips = data?.data ?? [];

  return (
    <>
      {/* A short image band rather than a full hero -- this page is about
          the results, so the photograph sets the tone and then gets out of
          the way. The search card overlaps its bottom edge, which is what
          stops the band reading as a random stripe. */}
      <section className="relative isolate">
        <div className="relative h-44 sm:h-52">
          <Image
            src="/images/hero-mountain-bus.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-zinc-950/60" />
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/40 to-zinc-950/80" />

          <div className="relative mx-auto flex h-full max-w-5xl items-start px-4 pt-7 sm:px-6 lg:px-8">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {filters.from && filters.to ? (
                  <>
                    {filters.from}{" "}
                    <span className="text-brand-bright">&rarr;</span>{" "}
                    {filters.to}
                  </>
                ) : (
                  "Find a bus"
                )}
              </h1>
              <p className="mt-1 text-sm text-zinc-300">
                Pick a departure, then choose your seat.
              </p>
            </div>
          </div>
        </div>

        {/* -mt pulls the card up over the band.
            `relative z-10` is NOT decoration: the band above is a
            positioned element, and a non-positioned sibling paints BELOW
            positioned ones -- so without this the card's labels disappear
            behind the photo. */}
        <div className="relative z-10 mx-auto -mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
          <Suspense>
            <TripSearchForm
              className="shadow-xl"
              defaultValues={{
                from: filters.from,
                to: filters.to,
                date: filters.date,
              }}
            />
          </Suspense>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 pb-12 sm:px-6 lg:px-8">
      <div className="mt-8 grid gap-6 lg:grid-cols-[220px_1fr]">
        {/* Filters. One row of controls, above/beside the results, never
            interleaved with them. */}
        <aside className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <SlidersHorizontal className="size-4" />
              Filters
            </p>
            {hasActiveFilters && (
              <Button variant="ghost" size="xs" onClick={resetFilters}>
                <X className="size-3" />
                Reset
              </Button>
            )}
          </div>

          <Separator />

          <Field>
            <FieldLabel htmlFor="busType">Bus type</FieldLabel>
            <Select
              items={BUS_TYPE_FILTER_LABELS}
              value={filters.busType ?? "any"}
              onValueChange={(value) =>
                setFilter("busType", value === "any" ? undefined : (value ?? undefined))
              }
            >
              <SelectTrigger id="busType" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any type</SelectItem>
                {BUS_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {BUS_TYPE_LABELS[type]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <div className="grid grid-cols-2 gap-2">
            <Field>
              <FieldLabel htmlFor="minFare">Min fare</FieldLabel>
              <Input
                id="minFare"
                type="number"
                min={0}
                placeholder="0"
                value={filters.minFare ?? ""}
                onChange={(event) =>
                  setFilter("minFare", event.target.value || undefined)
                }
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="maxFare">Max fare</FieldLabel>
              <Input
                id="maxFare"
                type="number"
                min={0}
                placeholder="Any"
                value={filters.maxFare ?? ""}
                onChange={(event) =>
                  setFilter("maxFare", event.target.value || undefined)
                }
              />
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="sort">Sort by</FieldLabel>
            <Select
              items={SORT_LABELS}
              value={filters.sort ?? "departure_asc"}
              onValueChange={(value) => setFilter("sort", value ?? undefined)}
            >
              <SelectTrigger id="sort" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="departure_asc">Earliest first</SelectItem>
                <SelectItem value="departure_desc">Latest first</SelectItem>
                <SelectItem value="fare_asc">Cheapest first</SelectItem>
                <SelectItem value="fare_desc">Most expensive first</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </aside>

        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <TripCardSkeleton key={i} />
            ))
          ) : trips.length === 0 ? (
            <div className="rounded-xl border border-dashed py-16 text-center">
              <p className="font-medium">No departures found</p>
              <p className="text-muted-foreground mt-1 text-sm">
                Try a different date, or widen your filters.
              </p>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={resetFilters}
                >
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* isFetching dims the old results while the next page loads,
                  so the list does not vanish and reappear. */}
              <div
                className={cn(
                  "space-y-3 transition-opacity",
                  isFetching ? "opacity-60" : "opacity-100"
                )}
              >
                {trips.map((trip) => (
                  <TripCard key={trip._id} trip={trip} />
                ))}
              </div>

              <TablePagination
                meta={data?.meta}
                onPageChange={(page) => setFilter("page", page)}
              />
            </>
          )}
        </div>
      </div>
      </div>
    </>
  );
}
