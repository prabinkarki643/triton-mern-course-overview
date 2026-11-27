// src/app/(public)/trips/[id]/page.tsx
import { Suspense } from "react";
import TripClient from "./trip-client";

// params is a Promise in Next 15+. Awaiting it is not optional -- reading
// params.id directly is the single most common cause of a page that 404s
// for no visible reason.
//
// Typed explicitly rather than with Next's generated PageProps<"/trips/[id]">,
// because that type only exists after a build has generated .next/types --
// so `npm run typecheck` on a fresh clone would fail before the first build.
export default async function TripDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense>
      <TripClient tripId={id} />
    </Suspense>
  );
}
