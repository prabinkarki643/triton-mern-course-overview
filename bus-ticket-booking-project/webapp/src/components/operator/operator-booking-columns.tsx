// src/components/operator/operator-booking-columns.tsx
"use client";

// Same bookings the customer sees as cards, rendered as columns -- because
// an operator scans forty at a time and a passenger reads one.
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Check, MoreHorizontal, Wallet, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useMarkBookingPaid,
  useUpdateBookingStatus,
} from "@/hooks/useBookings";
import { formatDate, formatNpr } from "@/lib/format";
import {
  bookingStatusIcon,
  bookingStatusLabel,
  bookingStatusVariant,
  paymentMethodLabel,
  paymentStatusLabel,
  paymentStatusVariant,
} from "@/lib/status";
import type { Booking } from "@/types/booking";

function OperatorBookingRowActions({ booking }: { booking: Booking }) {
  const updateStatus = useUpdateBookingStatus();
  const markPaid = useMarkBookingPaid();

  const canConfirm = booking.status === "pending";
  const canCancel = booking.status !== "cancelled";
  const canMarkPaid =
    booking.paymentMethod === "cod" &&
    booking.paymentStatus !== "paid" &&
    booking.status !== "cancelled";

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Booking actions"
            />
          }
        >
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            render={<Link href={`/operator/bookings/${booking._id}`} />}
          >
            View details
          </DropdownMenuItem>

          {canConfirm && (
            <DropdownMenuItem
              onClick={() =>
                updateStatus.mutate({ id: booking._id, status: "confirmed" })
              }
            >
              <Check className="size-4" />
              Confirm
            </DropdownMenuItem>
          )}

          {canMarkPaid && (
            <DropdownMenuItem onClick={() => markPaid.mutate(booking._id)}>
              <Wallet className="size-4" />
              Mark cash received
            </DropdownMenuItem>
          )}

          {canCancel && (
            <>
              <DropdownMenuSeparator />
              <AlertDialog>
                <AlertDialogTrigger
                  render={
                    <DropdownMenuItem
                      variant="destructive"
                      closeOnClick={false}
                    />
                  }
                >
                  <X className="size-4" />
                  Cancel booking
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Seats {booking.seats.join(", ")} will be released for
                      sale again, and the customer will be emailed.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep it</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() =>
                        updateStatus.mutate({
                          id: booking._id,
                          status: "cancelled",
                        })
                      }
                    >
                      Cancel booking
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export const operatorBookingColumns: ColumnDef<Booking>[] = [
  {
    accessorKey: "ticketRef",
    header: "Reference",
    cell: ({ row }) => (
      <span className="font-mono text-xs">{row.original.ticketRef}</span>
    ),
  },
  {
    id: "customer",
    header: "Customer",
    cell: ({ row }) => {
      const user = row.original.user;
      return typeof user === "object" ? (
        <div className="min-w-0">
          <p className="truncate font-medium">{user.name}</p>
          <p className="text-muted-foreground truncate text-xs">
            {user.phone}
          </p>
        </div>
      ) : (
        <span className="text-muted-foreground">--</span>
      );
    },
  },
  {
    id: "trip",
    header: "Trip",
    cell: ({ row }) => {
      const trip = row.original.trip;
      return (
        <div className="min-w-0 whitespace-nowrap">
          <p className="truncate text-sm">
            {trip?.busRoute?.origin} &rarr; {trip?.busRoute?.destination}
          </p>
          <p className="text-muted-foreground text-xs">
            {trip?.departureDate ? formatDate(trip.departureDate) : ""}{" "}
            {trip?.departureTime}
          </p>
        </div>
      );
    },
  },
  {
    accessorKey: "seats",
    header: "Seats",
    cell: ({ row }) => (
      <span className="font-mono text-xs">
        {row.original.seats.join(", ")}
      </span>
    ),
  },
  {
    accessorKey: "totalPrice",
    header: () => <div className="text-right">Total</div>,
    cell: ({ row }) => (
      <div className="text-right tabular-nums">
        {formatNpr(row.original.totalPrice)}
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      const Icon = bookingStatusIcon[status];
      return (
        <Badge variant={bookingStatusVariant[status]}>
          <Icon className="size-3" />
          {bookingStatusLabel[status]}
        </Badge>
      );
    },
  },
  {
    accessorKey: "paymentStatus",
    header: "Payment",
    cell: ({ row }) => (
      <div className="space-y-1">
        <Badge variant={paymentStatusVariant[row.original.paymentStatus]}>
          {paymentStatusLabel[row.original.paymentStatus]}
        </Badge>
        <p className="text-muted-foreground text-xs">
          {paymentMethodLabel[row.original.paymentMethod]}
        </p>
      </div>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <OperatorBookingRowActions booking={row.original} />,
  },
];
