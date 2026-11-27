// src/components/trips/trip-card.tsx
import Link from "next/link";
import { ArrowRight, Armchair, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatDateWithWeekday,
  formatDuration,
  formatNpr,
} from "@/lib/format";
import { BUS_TYPE_LABELS } from "@/types/bus";
import type { Trip } from "@/types/trip";

export function TripCard({ trip }: { trip: Trip }) {
  const available = trip.availableSeats ?? 0;
  const soldOut = available === 0;

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          {/* Departure and arrival times are the first thing a traveller
              looks for, so they lead. */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-xl font-semibold tabular-nums">
              {trip.departureTime}
            </span>
            <ArrowRight className="text-muted-foreground size-4" />
            <span className="text-xl font-semibold tabular-nums">
              {trip.arrivalTime}
            </span>
            <span className="text-muted-foreground flex items-center gap-1 text-xs">
              <Clock className="size-3.5" />
              {formatDuration(trip.busRoute?.durationHours ?? 0)}
            </span>
          </div>

          <p className="flex items-center gap-1.5 text-sm font-medium">
            <MapPin className="text-muted-foreground size-4 shrink-0" />
            <span className="truncate">
              {trip.busRoute?.origin} &rarr; {trip.busRoute?.destination}
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              {BUS_TYPE_LABELS[trip.bus?.busType] ?? trip.bus?.busType}
            </Badge>
            <span className="text-muted-foreground text-xs">
              {trip.bus?.busNumber}
            </span>
            <span className="text-muted-foreground text-xs">
              {formatDateWithWeekday(trip.departureDate)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-end justify-between gap-4 sm:flex-col sm:items-end">
          <div className="sm:text-right">
            <p className="text-2xl font-bold">{formatNpr(trip.fare)}</p>
            <p
              className={
                soldOut
                  ? "text-destructive flex items-center gap-1 text-xs sm:justify-end"
                  : "text-muted-foreground flex items-center gap-1 text-xs sm:justify-end"
              }
            >
              <Armchair className="size-3.5" />
              {soldOut ? "Sold out" : `${available} seats left`}
            </p>
          </div>

          <Button
            render={<Link href={`/trips/${trip._id}`} />}
            disabled={soldOut}
            className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
          >
            {soldOut ? "Sold out" : "Pick seats"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function TripCardSkeleton() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-5 w-56" />
          <Skeleton className="h-5 w-40" />
        </div>
        <div className="space-y-2 sm:text-right">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-9 w-28" />
        </div>
      </CardContent>
    </Card>
  );
}
