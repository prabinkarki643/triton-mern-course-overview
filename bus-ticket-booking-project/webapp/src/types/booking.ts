// src/types/booking.ts
import type { Trip } from "./trip";
import type { PaginationMeta } from "./user";

export type BookingStatus = "pending" | "confirmed" | "cancelled";
export type PaymentMethod = "cod" | "esewa";
export type PaymentStatus = "pending" | "paid" | "failed";
export type Gender = "male" | "female" | "other";

export const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "cancelled",
] as const;

export interface Passenger {
  name: string;
  phone: string;
  age?: number;
  gender?: Gender;
}

export interface Booking {
  _id: string;
  trip: Trip;
  user: string | { _id: string; name: string; email: string; phone: string };
  seats: string[];
  passengers: Passenger[];
  totalPrice: number;
  ticketRef: string;
  status: BookingStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionId?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingsResponse {
  data: Booking[];
  meta: PaginationMeta;
}

export interface BookingFilters {
  status?: BookingStatus;
  page?: number;
  limit?: number;
}

export interface CreateBookingData {
  trip: string;
  seats: string[];
  passengers: Passenger[];
  paymentMethod: PaymentMethod;
}

// GET /api/bookings/verify/:ticketRef -- public, so this is deliberately
// thin. No passenger names, no contact details; just enough to tell a
// conductor the ticket is real.
export interface TicketVerification {
  ticketRef: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  seats: string[];
  passengerCount: number;
  origin: string | null;
  destination: string | null;
  departureDate: string | null;
  departureTime: string | null;
  busNumber: string | null;
  busType: string | null;
}
