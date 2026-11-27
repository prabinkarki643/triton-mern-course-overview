// src/app/operator/buses/new/page.tsx
import { Suspense } from "react";
import NewBusClient from "./new-bus-client";

export default function NewBusPage() {
  return (
    <Suspense>
      <NewBusClient />
    </Suspense>
  );
}
