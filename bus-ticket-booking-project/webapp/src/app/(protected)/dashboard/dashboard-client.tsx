// src/app/(protected)/dashboard/dashboard-client.tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Armchair, CalendarCheck, Ticket, Wallet } from "lucide-react";
import { BookingCard, BookingCardSkeleton } from "@/components/booking/booking-card";
import { StatsCard } from "@/components/dashboard/stats-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useCurrentUser } from "@/hooks/useAuth";
import { useUserStats } from "@/hooks/useDashboard";
import { useMyBookings } from "@/hooks/useBookings";
import { formatNpr } from "@/lib/format";

export default function DashboardClient() {
  const { data: user } = useCurrentUser();
  const { data: stats, isLoading: statsLoading } = useUserStats();
  // A high limit so the upcoming/past split sees everything. A real app
  // would page this; for a teaching project one request is clearer.
  const { data: bookingsPage, isLoading: bookingsLoading } = useMyBookings({
    limit: 100,
  });

  // Captured once per mount rather than read during every render.
  // Date.now() is an impure call, so reading it in render makes the output
  // depend on when React happened to re-render -- and a dashboard does not
  // need second-accurate splitting anyway.
  const [now] = useState(() => Date.now());

  const bookings = useMemo(() => bookingsPage?.data ?? [], [bookingsPage]);

  // Split client-side on the trip's departure date. The API does not know
  // which half you want, and it already sent both.
  const { upcoming, past } = useMemo(() => {
    const upcomingList = bookings.filter(
      (booking) =>
        booking.trip?.departureDate &&
        new Date(booking.trip.departureDate).getTime() >= now &&
        booking.status !== "cancelled"
    );
    const pastList = bookings.filter(
      (booking) => !upcomingList.includes(booking)
    );
    return { upcoming: upcomingList, past: pastList };
  }, [bookings, now]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Your travel</h1>
        {user && (
          <p className="text-muted-foreground text-sm">
            Welcome back, {user.name}.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total bookings"
          value={stats?.totalBookings ?? 0}
          icon={<Ticket className="text-muted-foreground size-4" />}
          isLoading={statsLoading}
        />
        <StatsCard
          title="Upcoming journeys"
          value={stats?.upcomingBookings ?? 0}
          icon={<CalendarCheck className="text-muted-foreground size-4" />}
          isLoading={statsLoading}
        />
        <StatsCard
          title="Seats booked"
          value={stats?.seatsBooked ?? 0}
          icon={<Armchair className="text-muted-foreground size-4" />}
          isLoading={statsLoading}
        />
        <StatsCard
          title="Total spent"
          value={formatNpr(stats?.totalSpent ?? 0)}
          hint="Paid fares only"
          icon={<Wallet className="text-muted-foreground size-4" />}
          isLoading={statsLoading}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-base">Upcoming journeys</CardTitle>
          <Button variant="outline" size="sm" render={<Link href="/trips" />}>
            Book another
          </Button>
        </CardHeader>
        <CardContent>
          {bookingsLoading ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <BookingCardSkeleton />
              <BookingCardSkeleton />
            </div>
          ) : upcoming.length === 0 ? (
            <p className="text-muted-foreground py-6 text-center text-sm">
              Nothing booked yet.{" "}
              <Link href="/trips" className="underline">
                Find a bus
              </Link>
              .
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {upcoming.map((booking) => (
                <BookingCard key={booking._id} booking={booking} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {past.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Past and cancelled</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {past.slice(0, 6).map((booking) => (
                <BookingCard key={booking._id} booking={booking} />
              ))}
            </div>
            {past.length > 6 && (
              <div className="mt-4 text-center">
                <Button
                  variant="outline"
                  size="sm"
                  render={<Link href="/bookings" />}
                >
                  See all {past.length}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
