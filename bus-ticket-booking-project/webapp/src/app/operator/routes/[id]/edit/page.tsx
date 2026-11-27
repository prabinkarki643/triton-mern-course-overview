// src/app/operator/routes/[id]/edit/page.tsx
import { Suspense } from "react";
import EditRouteClient from "./edit-route-client";

export default async function EditRoutePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense>
      <EditRouteClient routeId={id} />
    </Suspense>
  );
}
