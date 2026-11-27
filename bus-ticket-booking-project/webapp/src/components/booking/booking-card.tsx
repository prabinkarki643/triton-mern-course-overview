// src/components/booking/booking-card.tsx
import Link from "next/link";
import { Armchair, ArrowRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateWithWeekday, formatNpr } from "@/lib/format";
import {
  bookingStatusIcon,
  bookingStatusLabel,
  bookingStatusVariant,
  paymentStatusLabel,
  paymentStatusVariant,
} from "@/lib/status";
import type { Booking } from "@/types/booking";

export function BookingCard({ booking }: { booking: Booking }) {
  const trip = booking.trip;
  const StatusIcon = bookingStatusIcon[booking.status];

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-medium">
              <MapPin className="text-muted-foreground size-4 shrink-0" />
              <span className="truncate">
                {trip?.busRoute?.origin} &rarr; {trip?.busRoute?.destination}
              </span>
            </p>
            <p className="text-muted-foreground mt-1 font-mono text-xs">
              {booking.ticketRef}
            </p>
          </div>

          {/* Icon + word, so the status never rides on colour alone. */}
          <Badge
            variant={bookingStatusVariant[booking.status]}
            className="shrink-0"
          >
            <StatusIcon className="size-3" />
            {bookingStatusLabel[booking.status]}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="font-semibold tabular-nums">
            {trip?.departureTime}
          </span>
          <ArrowRight className="text-muted-foreground size-3.5" />
          <span className="font-semibold tabular-nums">
            {trip?.arrivalTime}
          </span>
          <span className="text-muted-foreground text-xs">
            {trip?.departureDate
              ? formatDateWithWeekday(trip.departureDate)
              : ""}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground flex items-center gap-1">
            <Armchair className="size-3.5" />
            {booking.seats.join(", ")}
          </span>
          <Badge variant={paymentStatusVariant[booking.paymentStatus]}>
            {paymentStatusLabel[booking.paymentStatus]}
          </Badge>
        </div>

        <div className="flex items-center justify-between gap-3 border-t pt-3">
          <span className="font-semibold">
            {formatNpr(booking.totalPrice)}
          </span>
          <Button
            variant="outline"
            size="sm"
            render={<Link href={`/bookings/${booking._id}`} />}
          >
            View
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function BookingCardSkeleton() {
  return (
    <Card>
      <CardContent className="space-y-3 p-4">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-40" />
        <div className="flex items-center justify-between border-t pt-3">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-8 w-16" />
        </div>
      </CardContent>
    </Card>
  );
}
