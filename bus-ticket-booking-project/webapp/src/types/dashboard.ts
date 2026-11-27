// src/types/dashboard.ts
import type { Booking } from "./booking";

export interface OperatorStats {
  totalBuses: number;
  totalRoutes: number;
  scheduledTrips: number;
  totalBookings: number;
  totalRevenue: number;
  pendingBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  seatsSold: number;
}

export interface UserStats {
  totalBookings: number;
  totalSpent: number;
  seatsBooked: number;
  upcomingBookings: number;
}

// One row per calendar day. The API fills in quiet days with zeros rather
// than omitting them, so a chart cannot silently misrepresent the shape of
// a week.
export interface RevenuePoint {
  date: string;
  revenue: number;
  bookings: number;
}

export type DashboardBooking = Booking;
