// src/app/(public)/page.tsx
// The landing page. A Server Component with no cookie read and no
// per-request data, so Next can prerender it -- which is why `/` shows as
// static in the build output while the guarded routes show as dynamic.
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Armchair,
  ArrowRight,
  CreditCard,
  QrCode,
  ShieldCheck,
} from "lucide-react";

import { TripSearchForm } from "@/components/trips/trip-search-form";
import { PopularRoutes } from "@/components/trips/popular-routes";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Armchair,
    title: "Pick your own seat",
    body: "A real seat map for every bus, with the seats somebody else already took greyed out.",
  },
  {
    icon: CreditCard,
    title: "Pay with eSewa or cash",
    body: "Pay online and your seat is confirmed straight away, or settle up with the conductor.",
  },
  {
    icon: QrCode,
    title: "A ticket with a QR code",
    body: "Show your phone when you board. Nothing to print, nothing to lose.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* ---------------------------------------------------------------
          HERO
          The photograph is the background, not a decoration beside the
          text -- so it needs a scrim over it or the white heading sits on
          a bright sky and becomes unreadable. The gradient below is doing
          contrast work, not styling.
      ---------------------------------------------------------------- */}
      <section className="relative isolate overflow-hidden">
        <Image
          src="/images/hero-mountain-bus.jpg"
          alt=""
          fill
          // priority: this is the Largest Contentful Paint element, so it
          // must not be lazy-loaded.
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        {/* Two layers: a dark wash for overall contrast, and a stronger
            bottom-up gradient so the search card edge stays defined. */}
        <div className="absolute inset-0 -z-10 bg-zinc-950/70" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-zinc-950/90 via-zinc-950/30 to-zinc-950/60" />

        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-brand-bright mb-3 flex items-center justify-center gap-2 text-sm font-medium">
              <ShieldCheck className="size-4" />
              Seat-level booking, nationwide
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Bus tickets across Nepal,{" "}
              <span className="text-brand-bright">seat of your choice</span>
            </h1>
            <p className="mt-4 text-lg text-zinc-200">
              Search departures, pick exactly where you want to sit, and pay
              however suits you.
            </p>
          </div>

          <Suspense>
            <TripSearchForm className="mx-auto mt-10 max-w-3xl shadow-2xl" />
          </Suspense>

          <p className="mt-4 text-center text-xs text-zinc-400">
            No booking fee &middot; Free cancellation while a booking is
            pending
          </p>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          POPULAR ROUTES
      ---------------------------------------------------------------- */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Popular routes
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Published by the operators running them.
            </p>
          </div>
          <Button variant="outline" render={<Link href="/trips" />}>
            See every departure
            <ArrowRight className="size-4" />
          </Button>
        </div>

        {/* A client component: it reads the real routes table, so the
            cards are whatever operators have actually published -- with
            their own photographs when they have uploaded one. */}
        <Suspense>
          <PopularRoutes />
        </Suspense>
      </section>

      {/* ---------------------------------------------------------------
          HOW IT WORKS
      ---------------------------------------------------------------- */}
      <section className="bg-muted/40 border-y">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="space-y-2">
                <div className="bg-brand-subtle text-brand flex size-11 items-center justify-center rounded-xl">
                  <feature.icon className="size-5" />
                </div>
                <h3 className="font-semibold">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          OPERATOR CTA
          Half photo, half copy, so the page does not end on a flat band.
      ---------------------------------------------------------------- */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-2xl border md:grid-cols-2">
          <div className="relative min-h-56 md:min-h-full">
            <Image
              src="/images/operator-fleet.jpg"
              alt="A line of coaches parked below snow-covered mountains"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="bg-card flex flex-col justify-center gap-4 p-8">
            <h2 className="text-2xl font-semibold tracking-tight">
              Run buses yourself?
            </h2>
            <p className="text-muted-foreground text-sm">
              List your fleet, draw your routes, schedule departures and watch
              every booking land in one dashboard &mdash; with the seat map
              built from your own coach layout.
            </p>
            <ul className="space-y-1.5 text-sm">
              {[
                "Seat layouts per coach, including the back row",
                "Confirm bookings and record cash in one click",
                "Revenue and booking charts out of the box",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <ShieldCheck className="text-brand mt-0.5 size-4 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <div>
              <Button
                render={<Link href="/register" />}
                className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
              >
                Register as an operator
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
