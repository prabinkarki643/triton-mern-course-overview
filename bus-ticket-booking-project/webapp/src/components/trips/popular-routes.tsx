// src/components/trips/popular-routes.tsx
"use client";

// The routes shown on the landing page, driven by the REAL routes table.
//
// Three things this has to survive, which is why it is not just a map over
// the API response:
//
//  1. A route with no photo. Operators are not photographers, and an empty
//     grey box on the home page looks broken. Falls back to a bundled
//     image chosen by destination, then to a generic one.
//  2. The same journey from two operators. Kathmandu to Pokhara is run by
//     many companies, and three identical cards is a silly home page. They
//     are de-duplicated on origin+destination.
//  3. The API being down, or a fresh database with no routes at all. The
//     bundled list renders instead, so the page is never empty.
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { useRoutes } from "@/hooks/useRoutes";
import { routeImageUrl } from "@/lib/image-url";
import { formatDuration } from "@/lib/format";
import { FALLBACK_ROUTES, fallbackImageFor } from "@/lib/popular-routes";

const MAX_CARDS = 3;

interface Card {
  key: string;
  from: string;
  to: string;
  image: string;
  hours: number;
}

export function PopularRoutes() {
  const { data, isLoading, isError } = useRoutes({ limit: 12 });

  const apiRoutes = data?.data ?? [];

  // De-duplicate on the journey, keeping the first one seen -- and prefer
  // a route that actually has a photo over one that does not.
  const seen = new Map<string, Card>();

  for (const route of apiRoutes) {
    const key = `${route.origin.toLowerCase()}-${route.destination.toLowerCase()}`;
    const existing = seen.get(key);

    if (existing && !route.image) continue;
    if (existing && existing.image.startsWith("http") ) continue;

    seen.set(key, {
      key,
      from: route.origin,
      to: route.destination,
      image: route.image
        ? routeImageUrl(route.image)
        : fallbackImageFor(route.destination),
      hours: route.durationHours,
    });
  }

  const cards: Card[] = Array.from(seen.values()).slice(0, MAX_CARDS);

  // Nothing real to show -- a brand new database, or the API is down.
  const usingFallback = cards.length === 0;
  const shown: Card[] = usingFallback
    ? FALLBACK_ROUTES.slice(0, MAX_CARDS).map((route) => ({
        key: `${route.from}-${route.to}`,
        from: route.from,
        to: route.to,
        image: route.image,
        hours: route.hours,
      }))
    : cards;

  if (isLoading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: MAX_CARDS }).map((_, i) => (
          <Skeleton key={i} className="aspect-[4/3] w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((route) => (
          <Link
            key={route.key}
            href={`/trips?from=${encodeURIComponent(route.from)}&to=${encodeURIComponent(route.to)}`}
            className="group focus-visible:ring-ring relative block overflow-hidden rounded-xl border focus-visible:ring-2 focus-visible:outline-none"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              {/* unoptimized for operator uploads: they come from the
                  Express server on another origin, which next/image would
                  need remotePatterns configured for. The bundled fallbacks
                  are local, so those go through the optimiser. */}
              <Image
                src={route.image}
                alt={`${route.to}, Nepal`}
                fill
                unoptimized={route.image.startsWith("http")}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* White text over an unknown photograph needs a scrim. */}
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/25 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="flex items-center gap-1.5 text-lg font-semibold text-white">
                  {route.from}
                  <ArrowRight className="size-4 shrink-0" />
                  {route.to}
                </p>
              </div>
            </div>

            <div className="bg-card flex items-center justify-between gap-2 px-4 py-3 text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Clock className="size-3.5" />
                about {formatDuration(route.hours)}
              </span>
              <span className="text-brand font-medium">
                See departures
              </span>
            </div>
          </Link>
        ))}
      </div>

      {usingFallback && !isError && (
        <p className="text-muted-foreground mt-4 text-xs">
          Example journeys &mdash; no operator has published a route yet.
        </p>
      )}
    </>
  );
}
