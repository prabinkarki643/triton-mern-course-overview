// src/components/operator/bus-columns.tsx
"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { ImageOff, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDeleteBus } from "@/hooks/useBuses";
import { firstBusImageUrl } from "@/lib/image-url";
import { BUS_TYPE_LABELS, SEAT_PATTERN_LABELS, type Bus } from "@/types/bus";

function BusRowActions({ bus }: { bus: Bus }) {
  const deleteBus = useDeleteBus();

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Bus actions" />
          }
        >
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            render={<Link href={`/operator/buses/${bus._id}/edit`} />}
          >
            <Pencil className="size-4" />
            Edit
          </DropdownMenuItem>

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
                <AlertDialogTitle>Delete this bus?</AlertDialogTitle>
                <AlertDialogDescription>
                  {bus.busNumber} and its photos will be removed. Any trip
                  still scheduled on it must be cancelled first.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction onClick={() => deleteBus.mutate(bus._id)}>
                  Delete bus
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export const busColumns: ColumnDef<Bus>[] = [
  {
    id: "bus",
    header: "Bus",
    cell: ({ row }) => {
      const image = firstBusImageUrl(row.original.images);
      return (
        <div className="flex items-center gap-3">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={row.original.busNumber}
              className="size-10 shrink-0 rounded-md border object-cover"
            />
          ) : (
            <div className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-md border">
              <ImageOff className="size-4" />
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate font-medium">{row.original.busNumber}</p>
            <p className="text-muted-foreground text-xs">
              {BUS_TYPE_LABELS[row.original.busType] ?? row.original.busType}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    id: "layout",
    header: "Seating",
    cell: ({ row }) => {
      const layout = row.original.seatLayout;
      return (
        <div className="whitespace-nowrap">
          <p className="text-sm">
            {SEAT_PATTERN_LABELS[layout.pattern] ?? layout.pattern}
          </p>
          <p className="text-muted-foreground text-xs">
            {layout.rows} rows
            {layout.lastRowSeats ? `, back row ${layout.lastRowSeats}` : ""}
          </p>
        </div>
      );
    },
  },
  {
    accessorKey: "totalSeats",
    header: () => <div className="text-right">Seats</div>,
    cell: ({ row }) => (
      <div className="text-right font-medium tabular-nums">
        {row.original.totalSeats}
      </div>
    ),
  },
  {
    accessorKey: "amenities",
    header: "On board",
    cell: ({ row }) => {
      const amenities = row.original.amenities ?? [];
      if (amenities.length === 0) {
        return <span className="text-muted-foreground text-xs">--</span>;
      }
      return (
        <div className="flex flex-wrap gap-1">
          {amenities.slice(0, 2).map((amenity) => (
            <Badge key={amenity} variant="secondary" className="text-xs">
              {amenity}
            </Badge>
          ))}
          {amenities.length > 2 && (
            <Badge variant="outline" className="text-xs">
              +{amenities.length - 2}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) =>
      row.original.isActive ? (
        <Badge variant="default">Active</Badge>
      ) : (
        <Badge variant="secondary">Retired</Badge>
      ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <BusRowActions bus={row.original} />,
  },
];
