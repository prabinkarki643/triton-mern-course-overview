// src/app/operator/bookings/[id]/page.tsx
import { Suspense } from "react";
import OperatorBookingDetailClient from "./operator-booking-detail-client";

export default async function OperatorBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense>
      <OperatorBookingDetailClient bookingId={id} />
    </Suspense>
  );
}
