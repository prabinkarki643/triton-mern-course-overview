// src/app/(public)/tickets/[ref]/page.tsx
// Where a scanned QR code lands. PUBLIC and unauthenticated, because the
// person scanning it is a conductor with a phone, not an account holder.
import { Suspense } from "react";
import TicketVerifyClient from "./ticket-verify-client";

export default async function TicketVerifyPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;

  return (
    <Suspense>
      <TicketVerifyClient ticketRef={ref} />
    </Suspense>
  );
}
