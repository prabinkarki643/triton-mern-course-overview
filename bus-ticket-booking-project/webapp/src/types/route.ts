// src/types/route.ts
import type { PaginationMeta } from "./user";

export interface BusRoute {
  _id: string;
  origin: string;
  destination: string;
  distanceKm: number;
  durationHours: number;
  operator: string | { _id: string; name: string; email: string };
  // A bare filename, served from the backend at /uploads/routes/<name>.
  image?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RoutesResponse {
  data: BusRoute[];
  meta: PaginationMeta;
}

export interface RouteFilters {
  origin?: string;
  destination?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateRouteData {
  origin: string;
  destination: string;
  distanceKm: number;
  durationHours: number;
}

// Create goes up as multipart so the photo can travel with the text
// fields -- same as a bus. Update stays JSON; the photo has its own
// endpoints, because replacing a picture is a separate action from
// correcting a distance.

export type UpdateRouteData = Partial<CreateRouteData>;
