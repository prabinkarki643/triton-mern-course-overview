// src/types/trip.ts
import type { Bus, BusType, SeatMap } from "./bus";
import type { BusRoute } from "./route";
import type { PaginationMeta } from "./user";

export const TRIP_STATUSES = [
  "scheduled",
  "departed",
  "cancelled",
  "completed",
] as const;

export type TripStatus = (typeof TRIP_STATUSES)[number];

export const TRIP_STATUS_LABELS: Record<TripStatus, string> = {
  scheduled: "Scheduled",
  departed: "Departed",
  cancelled: "Cancelled",
  completed: "Completed",
};

export interface Trip {
  _id: string;
  bus: Bus;
  busRoute: BusRoute;
  operator: string | { _id: string; name: string; email?: string };
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  fare: number;
  bookedSeats: string[];
  status: TripStatus;
  createdAt: string;
  updatedAt: string;
  // Computed by the API, never stored -- two numbers that must agree are two
  // chances to disagree.
  availableSeats?: number;
  // Only GET /trips/:id includes this.
  seatMap?: SeatMap | null;
}

export interface TripsResponse {
  data: Trip[];
  meta: PaginationMeta;
}

export interface TripFilters {
  from?: string;
  to?: string;
  date?: string;
  busType?: BusType;
  minFare?: number;
  maxFare?: number;
  status?: TripStatus;
  sort?: "departure_asc" | "departure_desc" | "fare_asc" | "fare_desc";
  page?: number;
  limit?: number;
}

export interface CreateTripData {
  bus: string;
  busRoute: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  fare: number;
}

export type UpdateTripData = Partial<CreateTripData>;
