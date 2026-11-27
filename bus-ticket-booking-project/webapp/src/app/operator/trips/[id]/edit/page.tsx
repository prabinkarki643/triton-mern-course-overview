// src/app/operator/trips/[id]/edit/page.tsx
import { Suspense } from "react";
import EditTripClient from "./edit-trip-client";

export default async function EditTripPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense>
      <EditTripClient tripId={id} />
    </Suspense>
  );
}
