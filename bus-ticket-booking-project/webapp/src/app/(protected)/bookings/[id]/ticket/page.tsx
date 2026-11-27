// src/app/(protected)/bookings/[id]/ticket/page.tsx
import { Suspense } from "react";
import TicketClient from "./ticket-client";

export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense>
      <TicketClient bookingId={id} />
    </Suspense>
  );
}
