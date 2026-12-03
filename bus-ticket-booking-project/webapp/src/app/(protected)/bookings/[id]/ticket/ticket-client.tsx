// src/app/(protected)/bookings/[id]/ticket/ticket-client.tsx
"use client";

// The e-ticket. Designed to be shown on a phone or printed, which is why
// the print styles hide everything that is not the ticket itself.
//
// The QR encodes a URL to the PUBLIC /tickets/<ref> page, not just the
// reference. A QR code with no scanner target is decoration; this one opens
// a page that tells a conductor whether the ticket is real and paid.
import Link from "next/link";
import QRCode from "react-qr-code";
import { ArrowLeft, Armchair, ArrowRight, MapPin, Printer } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useBookingTicket } from "@/hooks/useBookings";
import { useIsMounted } from "@/hooks/use-is-mounted";
import {
  formatDateWithWeekday,
  formatDuration,
  formatNpr,
} from "@/lib/format";
import {
  bookingStatusIcon,
  bookingStatusLabel,
  bookingStatusVariant,
  paymentMethodLabel,
  paymentStatusLabel,
  paymentStatusVariant,
} from "@/lib/status";
import { BUS_TYPE_LABELS } from "@/types/bus";

export default function TicketClient({ bookingId }: { bookingId: string }) {
  const { data: booking, isLoading } = useBookingTicket(bookingId);

  // The QR target is built from window.location.origin, which does not
  // exist during the server render -- hence the mount guard. It must be
  // called before any early return, because hooks cannot run conditionally.
  const mounted = useIsMounted();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-8">
        <Skeleton className="h-[520px] w-full rounded-xl" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="font-medium">We could not find that ticket.</p>
        <Button
          variant="outline"
          className="mt-4"
          render={<Link href="/bookings" />}
        >
          Back to my tickets
        </Button>
      </div>
    );
  }

  const trip = booking.trip;
  const StatusIcon = bookingStatusIcon[booking.status];
  // The origin the viewer is already on is by definition the right one to
  // encode -- this page and /tickets/<ref> are the same app, so it cannot
  // drift. A NEXT_PUBLIC_ variable would be inlined at BUILD time instead,
  // so one forgotten deploy prints "http://localhost:3003/..." onto every
  // real ticket: unscannable, with nothing to warn you. See project lesson
  // 05 sections 5.5 and 5.7.
  //
  // Empty until mount; the QR is not rendered until then either.
  const verifyUrl = mounted
    ? `${window.location.origin}/tickets/${booking.ticketRef}`
    : "";

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      {/* print:hidden -- nobody wants the navigation on a printed ticket. */}
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Button
          variant="ghost"
          size="sm"
          render={<Link href={`/bookings/${booking._id}`} />}
        >
          <ArrowLeft className="size-4" />
          Back
        </Button>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="size-4" />
          Print
        </Button>
      </div>

      <Card className="overflow-hidden print:border-0 print:shadow-none">
        {/* Stub header */}
        <div className="bg-brand-strong text-brand-foreground px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs opacity-80">BookBusTicket</p>
              <p className="text-lg font-semibold">E-ticket</p>
            </div>
            <div className="text-right">
              <p className="text-xs opacity-80">Reference</p>
              <p className="font-mono text-lg font-semibold">
                {booking.ticketRef}
              </p>
            </div>
          </div>
        </div>

        <CardContent className="space-y-5 p-5">
          <div className="flex flex-wrap gap-2">
            <Badge variant={bookingStatusVariant[booking.status]}>
              <StatusIcon className="size-3" />
              {bookingStatusLabel[booking.status]}
            </Badge>
            <Badge variant={paymentStatusVariant[booking.paymentStatus]}>
              {paymentStatusLabel[booking.paymentStatus]}
            </Badge>
            <Badge variant="outline">
              {paymentMethodLabel[booking.paymentMethod]}
            </Badge>
          </div>

          {/* Journey */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-2xl font-semibold tabular-nums">
                {trip?.departureTime}
              </span>
              <ArrowRight className="text-muted-foreground size-4" />
              <span className="text-2xl font-semibold tabular-nums">
                {trip?.arrivalTime}
              </span>
              {trip?.busRoute?.durationHours ? (
                <span className="text-muted-foreground text-xs">
                  {formatDuration(trip.busRoute.durationHours)}
                </span>
              ) : null}
            </div>
            <p className="flex items-center gap-2 font-medium">
              <MapPin className="text-muted-foreground size-4" />
              {trip?.busRoute?.origin} &rarr; {trip?.busRoute?.destination}
            </p>
            <p className="text-muted-foreground text-sm">
              {trip?.departureDate
                ? formatDateWithWeekday(trip.departureDate)
                : ""}
              {trip?.bus?.busNumber ? ` · Bus ${trip.bus.busNumber}` : ""}
              {trip?.bus?.busType
                ? ` · ${BUS_TYPE_LABELS[trip.bus.busType] ?? trip.bus.busType}`
                : ""}
            </p>
          </div>

          <Separator className="border-dashed" />

          {/* Seats + QR side by side, as a real ticket stub reads. */}
          <div className="flex items-start justify-between gap-5">
            <div className="min-w-0 flex-1 space-y-3">
              <div>
                <p className="text-muted-foreground text-xs">Seats</p>
                <p className="flex items-center gap-1.5 text-lg font-semibold">
                  <Armchair className="size-4" />
                  {booking.seats.join(", ")}
                </p>
              </div>

              <div>
                <p className="text-muted-foreground text-xs">Passengers</p>
                <ul className="mt-0.5 space-y-0.5 text-sm">
                  {booking.passengers.map((passenger, index) => (
                    <li key={`${passenger.name}-${index}`}>
                      <span className="text-muted-foreground mr-1.5 font-mono text-xs">
                        {booking.seats[index]}
                      </span>
                      {passenger.name}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-muted-foreground text-xs">Fare paid</p>
                <p className="text-lg font-semibold">
                  {formatNpr(booking.totalPrice)}
                </p>
              </div>
            </div>

            <div className="shrink-0 text-center">
              {/* Pure SVG, so it prints crisply at any size and needs no
                  canvas. White background + dark foreground regardless of
                  theme -- a scanner needs contrast, not a dark-mode QR. */}
              <div className="rounded-lg bg-white p-2">
                {mounted ? (
                  <QRCode
                    value={verifyUrl}
                    size={116}
                    bgColor="#ffffff"
                    fgColor="#0b0b0b"
                    level="M"
                  />
                ) : (
                  // Same 116px box, so the ticket does not reflow on mount.
                  <div className="size-[116px]" aria-hidden />
                )}
              </div>
              <p className="text-muted-foreground mt-2 max-w-[120px] text-[10px] leading-tight">
                Scan to verify this ticket
              </p>
            </div>
          </div>

          <Separator className="border-dashed" />

          <p className="text-muted-foreground text-xs">
            Show this ticket when you board. Please arrive 15 minutes before
            departure.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
