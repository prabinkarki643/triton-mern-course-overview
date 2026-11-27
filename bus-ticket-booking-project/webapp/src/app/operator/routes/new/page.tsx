// src/app/operator/routes/new/page.tsx
import { Suspense } from "react";
import NewRouteClient from "./new-route-client";

export default function NewRoutePage() {
  return (
    <Suspense>
      <NewRouteClient />
    </Suspense>
  );
}
