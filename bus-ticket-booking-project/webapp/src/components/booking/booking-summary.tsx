// src/components/booking/booking-summary.tsx
// The shared read-only view of a booking. Rendered on both the customer's
// detail page and the operator's, so the two can never describe the same
// booking differently.
import { Armchair, ArrowRight, Clock, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  formatDateTime,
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
import type { Booking } from "@/types/booking";

export function BookingSummary({ booking }: { booking: Booking }) {
  const trip = booking.trip;
  const StatusIcon = bookingStatusIcon[booking.status];

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle className="text-base">Booking</CardTitle>
          <p className="text-muted-foreground mt-1 font-mono text-sm">
            {booking.ticketRef}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant={bookingStatusVariant[booking.status]}>
            <StatusIcon className="size-3" />
            {bookingStatusLabel[booking.status]}
          </Badge>
          <Badge variant={paymentStatusVariant[booking.paymentStatus]}>
            {paymentStatusLabel[booking.paymentStatus]}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Journey */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-xl font-semibold tabular-nums">
              {trip?.departureTime}
            </span>
            <ArrowRight className="text-muted-foreground size-4" />
            <span className="text-xl font-semibold tabular-nums">
              {trip?.arrivalTime}
            </span>
            {trip?.busRoute?.durationHours ? (
              <span className="text-muted-foreground flex items-center gap-1 text-xs">
                <Clock className="size-3.5" />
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
            {trip?.bus?.busNumber ? ` · ${trip.bus.busNumber}` : ""}
            {trip?.bus?.busType
              ? ` · ${BUS_TYPE_LABELS[trip.bus.busType] ?? trip.bus.busType}`
              : ""}
          </p>
        </div>

        <Separator />

        {/* Seats and passengers */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Detail
            label="Seats"
            icon={<Armchair className="size-3.5" />}
            value={booking.seats.join(", ")}
          />
          <Detail
            label="Passengers"
            icon={<Users className="size-3.5" />}
            value={String(booking.passengers.length)}
          />
          <Detail
            label="Payment method"
            value={paymentMethodLabel[booking.paymentMethod]}
          />
          <Detail label="Total" value={formatNpr(booking.totalPrice)} />
          <Detail label="Booked" value={formatDateTime(booking.createdAt)} />
          {booking.transactionId && (
            <Detail
              label="Transaction"
              value={booking.transactionId}
              mono
            />
          )}
        </div>

        {booking.passengers.length > 0 && (
          <>
            <Separator />
            <div>
              <p className="mb-2 text-sm font-medium">Who is travelling</p>
              <ul className="space-y-1.5 text-sm">
                {booking.passengers.map((passenger, index) => (
                  <li
                    key={`${passenger.name}-${index}`}
                    className="flex items-center justify-between gap-3"
                  >
                    <span>
                      <span className="text-muted-foreground mr-2 font-mono text-xs">
                        {booking.seats[index]}
                      </span>
                      {passenger.name}
                      {passenger.age ? (
                        <span className="text-muted-foreground">
                          {" "}
                          ({passenger.age})
                        </span>
                      ) : null}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {passenger.phone}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {booking.cancellationReason && (
          <div className="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm">
            <span className="font-medium">Cancelled:</span>{" "}
            {booking.cancellationReason}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Detail({
  label,
  value,
  icon,
  mono = false,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div>
      <p className="text-muted-foreground text-xs">{label}</p>
      <p
        className={
          mono
            ? "mt-0.5 flex items-center gap-1.5 font-mono text-xs break-all"
            : "mt-0.5 flex items-center gap-1.5 text-sm font-medium"
        }
      >
        {icon}
        {value}
      </p>
    </div>
  );
}
