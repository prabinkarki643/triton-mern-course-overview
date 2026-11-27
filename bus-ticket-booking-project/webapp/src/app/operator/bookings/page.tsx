// src/app/operator/bookings/page.tsx
import { Suspense } from "react";
import OperatorBookingsClient from "./operator-bookings-client";

export default function OperatorBookingsPage() {
  return (
    <Suspense>
      <OperatorBookingsClient />
    </Suspense>
  );
}
