// src/components/dashboard/recent-bookings-columns.tsx
"use client";

// Column definitions are DATA, not a component -- which is why this file
// exports an array rather than JSX.
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatNpr } from "@/lib/format";
import {
  bookingStatusIcon,
  bookingStatusLabel,
  bookingStatusVariant,
  paymentStatusLabel,
  paymentStatusVariant,
} from "@/lib/status";
import type { Booking } from "@/types/booking";

export const recentBookingsColumns: ColumnDef<Booking>[] = [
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
            {user.email}
          </p>
        </div>
      ) : (
        <span className="text-muted-foreground">--</span>
      );
    },
  },
  {
    id: "route",
    header: "Route",
    cell: ({ row }) => {
      const route = row.original.trip?.busRoute;
      return route ? (
        <span className="whitespace-nowrap">
          {route.origin} &rarr; {route.destination}
        </span>
      ) : (
        <span className="text-muted-foreground">--</span>
      );
    },
  },
  {
    id: "departure",
    header: "Departs",
    cell: ({ row }) => {
      const trip = row.original.trip;
      return trip?.departureDate ? (
        <span className="whitespace-nowrap">
          {formatDate(trip.departureDate)} {trip.departureTime}
        </span>
      ) : (
        <span className="text-muted-foreground">--</span>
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
      <Badge variant={paymentStatusVariant[row.original.paymentStatus]}>
        {paymentStatusLabel[row.original.paymentStatus]}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <Button
        variant="ghost"
        size="sm"
        render={<Link href={`/operator/bookings/${row.original._id}`} />}
      >
        View
      </Button>
    ),
  },
];
