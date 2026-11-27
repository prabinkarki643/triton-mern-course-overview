// src/app/(protected)/bookings/page.tsx
import { Suspense } from "react";
import BookingsClient from "./bookings-client";
import { BookingCardSkeleton } from "@/components/booking/booking-card";

export default function BookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto grid max-w-5xl gap-3 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:px-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <BookingCardSkeleton key={i} />
          ))}
        </div>
      }
    >
      <BookingsClient />
    </Suspense>
  );
}
