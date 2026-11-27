// src/app/operator/routes/page.tsx
import { Suspense } from "react";
import RoutesClient from "./routes-client";

export default function OperatorRoutesPage() {
  return (
    <Suspense>
      <RoutesClient />
    </Suspense>
  );
}
