// src/app/(public)/tickets/[ref]/ticket-verify-client.tsx
"use client";

// The answer to one question: is this ticket real and paid?
//
// The API deliberately returns almost nothing here -- no passenger names,
// no phone numbers, no email. Anyone who can point a camera at a ticket can
// load this page, so it must not become a way of harvesting travellers'
// details.
import { Armchair, CircleCheck, CircleX, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useVerifyTicket } from "@/hooks/useBookings";
import { formatDateWithWeekday } from "@/lib/format";
import {
  bookingStatusLabel,
  bookingStatusVariant,
  paymentStatusLabel,
  paymentStatusVariant,
} from "@/lib/status";

export default function TicketVerifyClient({
  ticketRef,
}: {
  ticketRef: string;
}) {
  const { data: ticket, isLoading, isError } = useVerifyTicket(ticketRef);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !ticket) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <Card className="border-destructive/40">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <CircleX className="text-destructive size-10" />
            <p className="text-lg font-semibold">Ticket not found</p>
            <p className="text-muted-foreground text-sm">
              No ticket matches the reference{" "}
              <span className="font-mono">{ticketRef}</span>.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isValid = ticket.status === "confirmed";
  const isPaid = ticket.paymentStatus === "paid";

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Card>
        <CardHeader className="items-center text-center">
          {/* The verdict leads: an icon, a colour AND a word, so it is never
              carried by colour alone. */}
          {isValid ? (
            <CircleCheck
              className="mx-auto size-10"
              style={{ color: "var(--chart-status-good)" }}
            />
          ) : ticket.status === "cancelled" ? (
            <CircleX
              className="mx-auto size-10"
              style={{ color: "var(--chart-status-critical)" }}
            />
          ) : (
            <Clock
              className="mx-auto size-10"
              style={{ color: "var(--chart-status-warning)" }}
            />
          )}

          <CardTitle className="mt-2">
            {isValid
              ? "Valid ticket"
              : ticket.status === "cancelled"
                ? "Cancelled ticket"
                : "Not yet confirmed"}
          </CardTitle>
          <p className="text-muted-foreground font-mono text-sm">
            {ticket.ticketRef}
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-wrap justify-center gap-2">
            <Badge variant={bookingStatusVariant[ticket.status]}>
              {bookingStatusLabel[ticket.status]}
            </Badge>
            <Badge variant={paymentStatusVariant[ticket.paymentStatus]}>
              {paymentStatusLabel[ticket.paymentStatus]}
            </Badge>
          </div>

          <Separator />

          <dl className="space-y-2 text-sm">
            <Row label="Route">
              {ticket.origin} &rarr; {ticket.destination}
            </Row>
            <Row label="Departs">
              {ticket.departureDate
                ? `${formatDateWithWeekday(ticket.departureDate)} at ${ticket.departureTime}`
                : "--"}
            </Row>
            <Row label="Bus">{ticket.busNumber ?? "--"}</Row>
            <Row label="Seats">
              <span className="inline-flex items-center gap-1.5">
                <Armchair className="size-3.5" />
                {ticket.seats.join(", ")}
              </span>
            </Row>
            <Row label="Passengers">{ticket.passengerCount}</Row>
          </dl>

          {!isPaid && (
            <p
              className="rounded-lg border px-3 py-2 text-xs"
              style={{
                borderColor: "var(--chart-status-warning)",
                color: "var(--foreground)",
              }}
            >
              Fare not paid yet &mdash; collect on boarding.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}
