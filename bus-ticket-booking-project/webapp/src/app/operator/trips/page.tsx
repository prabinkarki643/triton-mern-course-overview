// src/app/operator/trips/page.tsx
import { Suspense } from "react";
import TripsClient from "./trips-client";

export default function OperatorTripsPage() {
  return (
    <Suspense>
      <TripsClient />
    </Suspense>
  );
}
