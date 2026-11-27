// src/app/operator/trips/new/page.tsx
import { Suspense } from "react";
import NewTripClient from "./new-trip-client";

export default function NewTripPage() {
  return (
    <Suspense>
      <NewTripClient />
    </Suspense>
  );
}
