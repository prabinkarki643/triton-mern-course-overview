// src/services/busApi.ts
import api from "./api";
import type { Bus, BusesResponse, BusFilters, UpdateBusData } from "@/types/bus";

export const busApi = {
  async getAll(filters: BusFilters = {}): Promise<BusesResponse> {
    const { data } = await api.get<BusesResponse>("/buses", {
      params: filters,
    });
    return data;
  },

  async getMine(filters: BusFilters = {}): Promise<BusesResponse> {
    const { data } = await api.get<BusesResponse>("/buses/my-buses", {
      params: filters,
    });
    return data;
  },

  async getById(id: string): Promise<Bus> {
    const { data } = await api.get<{ data: Bus }>(`/buses/${id}`);
    return data.data;
  },

  // Multipart: the photos travel with the text fields, so there is no
  // Content-Type here -- axios sets the multipart boundary itself, and
  // overriding it breaks the upload.
  async create(formData: FormData): Promise<Bus> {
    const { data } = await api.post<{ data: Bus }>("/buses", formData);
    return data.data;
  },

  async update(id: string, payload: UpdateBusData): Promise<Bus> {
    const { data } = await api.put<{ data: Bus }>(`/buses/${id}`, payload);
    return data.data;
  },

  async addImages(id: string, formData: FormData): Promise<Bus> {
    const { data } = await api.post<{ data: Bus }>(
      `/buses/${id}/images`,
      formData
    );
    return data.data;
  },

  async deleteImage(id: string, imageName: string): Promise<Bus> {
    const { data } = await api.delete<{ data: Bus }>(
      `/buses/${id}/images/${imageName}`
    );
    return data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/buses/${id}`);
  },
};
