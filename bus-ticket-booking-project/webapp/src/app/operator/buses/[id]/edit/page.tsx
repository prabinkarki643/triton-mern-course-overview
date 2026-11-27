// src/app/operator/buses/[id]/edit/page.tsx
import { Suspense } from "react";
import EditBusClient from "./edit-bus-client";

export default async function EditBusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense>
      <EditBusClient busId={id} />
    </Suspense>
  );
}
