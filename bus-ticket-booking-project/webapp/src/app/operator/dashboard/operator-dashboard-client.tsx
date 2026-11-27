// src/app/operator/dashboard/operator-dashboard-client.tsx
"use client";

// Stats, two charts, recent bookings. Everything is driven by hooks -- no
// useState, no useEffect, no raw fetch.
//
// The shell already supplies p-4 sm:p-6 around its children, so this page
// adds no outer padding of its own.
import { useState } from "react";
import Link from "next/link";
import { Bus, CalendarClock, Clock, Route, Ticket, Wallet } from "lucide-react";

import { StatsCard } from "@/components/dashboard/stats-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { BookingsStatusChart } from "@/components/dashboard/bookings-status-chart";
import { recentBookingsColumns } from "@/components/dashboard/recent-bookings-columns";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCurrentUser } from "@/hooks/useAuth";
import {
  useOperatorRecentBookings,
  useOperatorRevenue,
  useOperatorStats,
} from "@/hooks/useDashboard";
import { formatNpr } from "@/lib/format";

const RANGE_LABELS: Record<string, string> = {
  "7": "Last 7 days",
  "30": "Last 30 days",
  "90": "Last 90 days",
};

export default function OperatorDashboardClient() {
  const { data: user } = useCurrentUser();
  const [days, setDays] = useState(30);

  const { data: stats, isLoading: statsLoading } = useOperatorStats();
  const { data: revenue, isLoading: revenueLoading } =
    useOperatorRevenue(days);
  const { data: recentBookings, isLoading: bookingsLoading } =
    useOperatorRecentBookings();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Operator dashboard
          </h1>
          {user && (
            <p className="text-muted-foreground text-sm">
              Welcome back, {user.name}.
            </p>
          )}
        </div>
        <Button
          className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
          render={<Link href="/operator/trips/new" />}
        >
          <CalendarClock className="size-4" />
          Schedule a trip
        </Button>
      </div>

      {/* Stat tiles: single numbers with no comparison, so they are read,
          not plotted. */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Buses"
          value={stats?.totalBuses ?? 0}
          icon={<Bus className="text-muted-foreground size-4" />}
          isLoading={statsLoading}
        />
        <StatsCard
          title="Routes"
          value={stats?.totalRoutes ?? 0}
          icon={<Route className="text-muted-foreground size-4" />}
          isLoading={statsLoading}
        />
        <StatsCard
          title="Trips scheduled"
          value={stats?.scheduledTrips ?? 0}
          icon={<CalendarClock className="text-muted-foreground size-4" />}
          isLoading={statsLoading}
        />
        <StatsCard
          title="Revenue"
          value={formatNpr(stats?.totalRevenue ?? 0)}
          hint="Paid bookings only"
          icon={<Wallet className="text-muted-foreground size-4" />}
          isLoading={statsLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="text-base">Revenue</CardTitle>
              <CardDescription>
                Paid fares per day, last {days} days
              </CardDescription>
            </div>
            {/* The time-range control sits above the chart, in one row. */}
            <Select
              items={RANGE_LABELS}
              value={String(days)}
              onValueChange={(value) => setDays(Number(value))}
            >
              <SelectTrigger size="sm" className="w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenue} isLoading={revenueLoading} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bookings by status</CardTitle>
            <CardDescription>Across all of your trips</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <BookingsStatusChart
              pending={stats?.pendingBookings ?? 0}
              confirmed={stats?.confirmedBookings ?? 0}
              cancelled={stats?.cancelledBookings ?? 0}
              isLoading={statsLoading}
            />

            <div className="grid grid-cols-2 gap-3 border-t pt-4 text-sm">
              <div>
                <p className="text-muted-foreground text-xs">Seats sold</p>
                <p className="font-semibold">{stats?.seatsSold ?? 0}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Total bookings</p>
                <p className="font-semibold">{stats?.totalBookings ?? 0}</p>
              </div>
            </div>

            {(stats?.pendingBookings ?? 0) > 0 && (
              <Button
                variant="outline"
                className="w-full"
                render={<Link href="/operator/bookings?status=pending" />}
              >
                <Clock className="size-4" />
                Review {stats?.pendingBookings} pending
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-base">Recent bookings</CardTitle>
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/operator/bookings" />}
          >
            <Ticket className="size-4" />
            All bookings
          </Button>
        </CardHeader>
        <CardContent>
          {/* A snapshot of ten, so no pagination controls. */}
          <DataTable
            columns={recentBookingsColumns}
            data={recentBookings ?? []}
            isLoading={bookingsLoading}
            emptyMessage="No bookings yet."
            pageCount={1}
            pageIndex={0}
            pageSize={5}
          />
        </CardContent>
      </Card>
    </div>
  );
}
