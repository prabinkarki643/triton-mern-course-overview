// src/services/tripApi.ts
import api from "./api";
import type {
  CreateTripData,
  Trip,
  TripFilters,
  TripsResponse,
  UpdateTripData,
} from "@/types/trip";

export const tripApi = {
  // The public search.
  async search(filters: TripFilters = {}): Promise<TripsResponse> {
    const { data } = await api.get<TripsResponse>("/trips", {
      params: filters,
    });
    return data;
  },

  async getMine(filters: TripFilters = {}): Promise<TripsResponse> {
    const { data } = await api.get<TripsResponse>("/trips/my-trips", {
      params: filters,
    });
    return data;
  },

  // Includes seatMap and bookedSeats -- everything the seat picker needs.
  async getById(id: string): Promise<Trip> {
    const { data } = await api.get<{ data: Trip }>(`/trips/${id}`);
    return data.data;
  },

  async create(payload: CreateTripData): Promise<Trip> {
    const { data } = await api.post<{ data: Trip }>("/trips", payload);
    return data.data;
  },

  async update(id: string, payload: UpdateTripData): Promise<Trip> {
    const { data } = await api.put<{ data: Trip }>(`/trips/${id}`, payload);
    return data.data;
  },

  async updateStatus(id: string, status: string): Promise<Trip> {
    const { data } = await api.patch<{ data: Trip }>(`/trips/${id}/status`, {
      status,
    });
    return data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/trips/${id}`);
  },
};
