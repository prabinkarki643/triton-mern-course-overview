// src/app/(protected)/bookings/[id]/page.tsx
import { Suspense } from "react";
import BookingDetailClient from "./booking-detail-client";

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // The Suspense boundary is required: the client reads ?payment=success
  // with useSearchParams(), and without a boundary the build fails.
  return (
    <Suspense>
      <BookingDetailClient bookingId={id} />
    </Suspense>
  );
}
