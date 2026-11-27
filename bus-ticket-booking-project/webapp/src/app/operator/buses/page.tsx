// src/app/operator/buses/page.tsx
import { Suspense } from "react";
import BusesClient from "./buses-client";

export default function OperatorBusesPage() {
  return (
    <Suspense>
      <BusesClient />
    </Suspense>
  );
}
