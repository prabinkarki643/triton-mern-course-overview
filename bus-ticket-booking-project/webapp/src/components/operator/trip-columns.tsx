// src/components/operator/trip-columns.tsx
"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Ban, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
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
import { useDeleteTrip, useUpdateTripStatus } from "@/hooks/useTrips";
import { formatDateWithWeekday, formatNpr } from "@/lib/format";
import { tripStatusIcon, tripStatusVariant } from "@/lib/status";
import { TRIP_STATUS_LABELS, type Trip } from "@/types/trip";

function TripRowActions({ trip }: { trip: Trip }) {
  const updateStatus = useUpdateTripStatus();
  const deleteTrip = useDeleteTrip();

  const hasBookings = trip.bookedSeats.length > 0;
  const canCancel = trip.status === "scheduled";

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Trip actions" />
          }
        >
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            render={<Link href={`/operator/trips/${trip._id}/edit`} />}
          >
            <Pencil className="size-4" />
            Edit
          </DropdownMenuItem>

          {canCancel && (
            <>
              <DropdownMenuSeparator />
              <AlertDialog>
                <AlertDialogTrigger
                  render={<DropdownMenuItem closeOnClick={false} />}
                >
                  <Ban className="size-4" />
                  Cancel departure
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel this departure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      {hasBookings
                        ? `Every booking on this trip will be cancelled too -- ${trip.bookedSeats.length} seat(s) are sold. Passengers are emailed automatically.`
                        : "The trip will no longer appear in search results."}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep it running</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() =>
                        updateStatus.mutate({
                          id: trip._id,
                          status: "cancelled",
                        })
                      }
                    >
                      Cancel departure
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}

          <AlertDialog>
            <AlertDialogTrigger
              render={
                <DropdownMenuItem variant="destructive" closeOnClick={false} />
              }
            >
              <Trash2 className="size-4" />
              Delete
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this trip?</AlertDialogTitle>
                <AlertDialogDescription>
                  {hasBookings
                    ? "This trip has live bookings, so it cannot be deleted. Cancel it instead -- that keeps the record and tells the passengers."
                    : "The trip will be removed entirely. This cannot be undone."}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction
                  disabled={hasBookings}
                  onClick={() => deleteTrip.mutate(trip._id)}
                >
                  Delete trip
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export const tripColumns: ColumnDef<Trip>[] = [
  {
    id: "route",
    header: "Route",
    cell: ({ row }) => (
      <div className="min-w-0">
        <p className="truncate font-medium">
          {row.original.busRoute?.origin} &rarr;{" "}
          {row.original.busRoute?.destination}
        </p>
        <p className="text-muted-foreground text-xs">
          {row.original.bus?.busNumber}
        </p>
      </div>
    ),
  },
  {
    id: "departure",
    header: "Departs",
    cell: ({ row }) => (
      <div className="whitespace-nowrap">
        <p className="text-sm">
          {formatDateWithWeekday(row.original.departureDate)}
        </p>
        <p className="text-muted-foreground text-xs tabular-nums">
          {row.original.departureTime} &rarr; {row.original.arrivalTime}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "fare",
    header: () => <div className="text-right">Fare</div>,
    cell: ({ row }) => (
      <div className="text-right tabular-nums">
        {formatNpr(row.original.fare)}
      </div>
    ),
  },
  {
    id: "seats",
    header: () => <div className="text-right">Seats</div>,
    cell: ({ row }) => {
      const total = row.original.bus?.totalSeats ?? 0;
      const booked = row.original.bookedSeats.length;
      return (
        <div className="text-right text-sm tabular-nums">
          <span className="font-medium">{booked}</span>
          <span className="text-muted-foreground"> / {total}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      const Icon = tripStatusIcon[status];
      return (
        <Badge variant={tripStatusVariant[status]}>
          <Icon className="size-3" />
          {TRIP_STATUS_LABELS[status]}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <TripRowActions trip={row.original} />,
  },
];
