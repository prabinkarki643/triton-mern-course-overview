// src/app/operator/profile/page.tsx
import { Suspense } from "react";
import OperatorProfileClient from "./operator-profile-client";

export default function OperatorProfilePage() {
  return (
    <Suspense>
      <OperatorProfileClient />
    </Suspense>
  );
}
