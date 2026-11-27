// src/components/operator/route-columns.tsx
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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDuration } from "@/lib/format";
import { routeImageUrl } from "@/lib/image-url";
import { useDeleteRoute } from "@/hooks/useRoutes";
import type { BusRoute } from "@/types/route";

function RouteRowActions({ route }: { route: BusRoute }) {
  const deleteRoute = useDeleteRoute();

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Route actions" />
          }
        >
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            render={<Link href={`/operator/routes/${route._id}/edit`} />}
          >
            <Pencil className="size-4" />
            Edit
          </DropdownMenuItem>

          {/* A delete always names its consequence before it happens. */}
          <AlertDialog>
            <AlertDialogTrigger
              render={
                <DropdownMenuItem
                  variant="destructive"
                  // Keep the menu open so the dialog is not unmounted with it.
                  closeOnClick={false}
                />
              }
            >
              <Trash2 className="size-4" />
              Delete
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this route?</AlertDialogTitle>
                <AlertDialogDescription>
                  {route.origin} to {route.destination} will be removed. Any
                  trip still scheduled on it must be cancelled first.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteRoute.mutate(route._id)}
                >
                  Delete route
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export const routeColumns: ColumnDef<BusRoute>[] = [
  {
    id: "journey",
    header: "Journey",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        {row.original.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={routeImageUrl(row.original.image)}
            alt=""
            className="h-10 w-14 shrink-0 rounded-md border object-cover"
          />
        ) : (
          <div
            className="bg-muted text-muted-foreground flex h-10 w-14 shrink-0 items-center justify-center rounded-md border"
            title="No photo -- a stock image is used"
          >
            <ImageOff className="size-4" />
          </div>
        )}
        <span className="font-medium whitespace-nowrap">
          {row.original.origin} &rarr; {row.original.destination}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "distanceKm",
    header: () => <div className="text-right">Distance</div>,
    cell: ({ row }) => (
      <div className="text-right tabular-nums">
        {row.original.distanceKm} km
      </div>
    ),
  },
  {
    accessorKey: "durationHours",
    header: () => <div className="text-right">Duration</div>,
    cell: ({ row }) => (
      <div className="text-right tabular-nums">
        {formatDuration(row.original.durationHours)}
      </div>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <RouteRowActions route={row.original} />,
  },
];
