// src/services/routeApi.ts
import api from "./api";
import type {
  BusRoute,
  RouteFilters,
  RoutesResponse,
  UpdateRouteData,
} from "@/types/route";

export const routeApi = {
  async getAll(filters: RouteFilters = {}): Promise<RoutesResponse> {
    const { data } = await api.get<RoutesResponse>("/routes", {
      params: filters,
    });
    return data;
  },

  async getMine(filters: RouteFilters = {}): Promise<RoutesResponse> {
    const { data } = await api.get<RoutesResponse>("/routes/my-routes", {
      params: filters,
    });
    return data;
  },

  async getById(id: string): Promise<BusRoute> {
    const { data } = await api.get<{ data: BusRoute }>(`/routes/${id}`);
    return data.data;
  },

  // Multipart: the optional photo travels with the text fields. No
  // Content-Type header -- axios sets the multipart boundary itself, and
  // overriding it breaks the upload.
  async create(formData: FormData): Promise<BusRoute> {
    const { data } = await api.post<{ data: BusRoute }>("/routes", formData);
    return data.data;
  },

  async update(id: string, payload: UpdateRouteData): Promise<BusRoute> {
    const { data } = await api.put<{ data: BusRoute }>(
      `/routes/${id}`,
      payload
    );
    return data.data;
  },

  // Replaces whatever photo the route had -- the backend deletes the old
  // file, since a route holds exactly one.
  async setImage(id: string, formData: FormData): Promise<BusRoute> {
    const { data } = await api.post<{ data: BusRoute }>(
      `/routes/${id}/image`,
      formData
    );
    return data.data;
  },

  async deleteImage(id: string): Promise<BusRoute> {
    const { data } = await api.delete<{ data: BusRoute }>(
      `/routes/${id}/image`
    );
    return data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/routes/${id}`);
  },
};
