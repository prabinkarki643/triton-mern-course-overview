// src/types/bus.ts
import type { PaginationMeta } from "./user";

// `as const` then derive the union from it, rather than declaring the union
// and typing the array as BusType[]. Two reasons: there is one place to add
// a type, and z.enum(BUS_TYPES) then produces real string literals instead
// of plain `string` -- which is what lets a form's parsed output be assigned
// straight to a BusType field.
export const BUS_TYPES = [
  "tourist",
  "deluxe",
  "super-deluxe",
  "ac",
  "non-ac",
  "sleeper",
] as const;

export type BusType = (typeof BUS_TYPES)[number];

// Human labels for the enum. Keeping them next to the values means a select
// and a table badge can never disagree about what "super-deluxe" is called.
export const BUS_TYPE_LABELS: Record<BusType, string> = {
  tourist: "Tourist",
  deluxe: "Deluxe",
  "super-deluxe": "Super Deluxe",
  ac: "AC",
  "non-ac": "Non-AC",
  sleeper: "Sleeper",
};

export const SEAT_PATTERNS = ["2x2", "2x1", "3x2"] as const;

export type SeatPattern = (typeof SEAT_PATTERNS)[number];

export const SEAT_PATTERN_LABELS: Record<SeatPattern, string> = {
  "2x2": "2 + 2 (four across)",
  "2x1": "2 + 1 (three across)",
  "3x2": "3 + 2 (five across)",
};

export interface SeatLayout {
  pattern: SeatPattern;
  rows: number;
  lastRowSeats?: number;
}

export interface Seat {
  number: string;
  column: number;
}

export interface SeatRow {
  label: string;
  seats: Seat[];
  isLastRow: boolean;
}

export interface SeatMap {
  rows: SeatRow[];
  allSeats: string[];
  totalSeats: number;
  leftCount: number;
  rightCount: number;
}

export interface Bus {
  _id: string;
  busNumber: string;
  busType: BusType;
  seatLayout: SeatLayout;
  totalSeats: number;
  amenities: string[];
  images: string[];
  isActive: boolean;
  // Populated on detail endpoints, a bare id on some lists.
  operator: string | { _id: string; name: string; email: string };
  createdAt: string;
  updatedAt: string;
  // Only GET /buses/:id includes this.
  seatMap?: SeatMap;
}

export interface BusesResponse {
  data: Bus[];
  meta: PaginationMeta;
}

export interface BusFilters {
  search?: string;
  busType?: BusType;
  sort?: "newest" | "oldest" | "seats_asc" | "seats_desc";
  page?: number;
  limit?: number;
}

// PUT /api/buses/:id -- text fields only, all optional
export interface UpdateBusData {
  busNumber?: string;
  busType?: BusType;
  seatLayout?: SeatLayout;
  amenities?: string[];
  isActive?: boolean;
}

// Amenities the form offers. One list, used by the create and edit forms and
// the bus detail panel.
export const AMENITY_OPTIONS: string[] = [
  "WiFi",
  "Charging port",
  "Air conditioning",
  "Reclining seats",
  "Blanket",
  "Water bottle",
  "Snacks",
  "TV / Entertainment",
  "Toilet on board",
  "Luggage space",
];
