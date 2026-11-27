// src/app/operator/dashboard/page.tsx
import { Suspense } from "react";
import OperatorDashboardClient from "./operator-dashboard-client";

export default function OperatorDashboardPage() {
  return (
    <Suspense>
      <OperatorDashboardClient />
    </Suspense>
  );
}
