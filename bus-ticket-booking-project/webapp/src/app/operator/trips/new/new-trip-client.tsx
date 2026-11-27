// src/app/operator/trips/new/new-trip-client.tsx
"use client";

import { useRouter } from "next/navigation";
import { TripForm } from "@/components/operator/trip-form";
import { useCreateTrip } from "@/hooks/useTrips";

export default function NewTripClient() {
  const router = useRouter();
  const createTrip = useCreateTrip();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Schedule a trip</h1>
        <p className="text-muted-foreground text-sm">
          One bus, one route, one departure. This is what customers book.
        </p>
      </div>

      <TripForm
        isPending={createTrip.isPending}
        onSubmit={(values) =>
          createTrip.mutate(values, {
            onSuccess: () => router.push("/operator/trips"),
          })
        }
      />
    </div>
  );
}
