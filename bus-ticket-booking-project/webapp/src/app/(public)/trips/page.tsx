// src/app/(public)/trips/page.tsx
import { Suspense } from "react";
import TripsClient from "./trips-client";
import { TripCardSkeleton } from "@/components/trips/trip-card";

export default function TripsPage() {
  // The Suspense boundary IS required here: TripsClient calls
  // useSearchParams(), and without a boundary the production build fails
  // with "useSearchParams() should be wrapped in a suspense boundary".
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl space-y-3 px-4 py-8 sm:px-6 lg:px-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <TripCardSkeleton key={i} />
          ))}
        </div>
      }
    >
      <TripsClient />
    </Suspense>
  );
}
