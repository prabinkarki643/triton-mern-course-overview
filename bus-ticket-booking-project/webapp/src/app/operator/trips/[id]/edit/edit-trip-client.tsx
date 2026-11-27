// src/app/operator/trips/[id]/edit/edit-trip-client.tsx
"use client";

import { useRouter } from "next/navigation";
import { TripForm } from "@/components/operator/trip-form";
import { Skeleton } from "@/components/ui/skeleton";
import { useTrip, useUpdateTrip } from "@/hooks/useTrips";

export default function EditTripClient({ tripId }: { tripId: string }) {
  const router = useRouter();
  const { data: trip, isLoading } = useTrip(tripId);
  const updateTrip = useUpdateTrip();

  if (isLoading) {
    return <Skeleton className="h-96 max-w-2xl rounded-xl" />;
  }

  if (!trip) {
    return <p className="text-muted-foreground">Trip not found.</p>;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit trip</h1>
        <p className="text-muted-foreground text-sm">
          {trip.busRoute?.origin} to {trip.busRoute?.destination}
        </p>
      </div>

      <TripForm
        trip={trip}
        isPending={updateTrip.isPending}
        onSubmit={(values) =>
          updateTrip.mutate(
            { id: tripId, payload: values },
            { onSuccess: () => router.push("/operator/trips") }
          )
        }
      />
    </div>
  );
}
