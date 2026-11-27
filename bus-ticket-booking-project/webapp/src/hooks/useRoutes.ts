// src/hooks/useRoutes.ts
"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { routeApi } from "@/services/routeApi";
import type { RouteFilters, UpdateRouteData } from "@/types/route";

export const routeKeys = {
  all: ["routes"] as const,
  lists: () => [...routeKeys.all, "list"] as const,
  list: (filters: RouteFilters) => [...routeKeys.lists(), filters] as const,
  mine: (filters: RouteFilters) => [...routeKeys.all, "mine", filters] as const,
  details: () => [...routeKeys.all, "detail"] as const,
  detail: (id: string) => [...routeKeys.details(), id] as const,
};

export function useRoutes(filters: RouteFilters = {}) {
  return useQuery({
    queryKey: routeKeys.list(filters),
    queryFn: () => routeApi.getAll(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useMyRoutes(filters: RouteFilters = {}) {
  return useQuery({
    queryKey: routeKeys.mine(filters),
    queryFn: () => routeApi.getMine(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useRoute(id: string) {
  return useQuery({
    queryKey: routeKeys.detail(id),
    queryFn: () => routeApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateRoute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => routeApi.create(formData),
    onSuccess: () => {
      toast.success("Route added");
      queryClient.invalidateQueries({ queryKey: routeKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to add route");
    },
  });
}

export function useUpdateRoute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateRouteData }) =>
      routeApi.update(id, payload),
    onSuccess: (_route, variables) => {
      toast.success("Route updated");
      queryClient.invalidateQueries({ queryKey: routeKeys.all });
      queryClient.invalidateQueries({
        queryKey: routeKeys.detail(variables.id),
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update route");
    },
  });
}

export function useSetRouteImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      routeApi.setImage(id, formData),
    onSuccess: (_route, variables) => {
      toast.success("Route photo updated");
      queryClient.invalidateQueries({ queryKey: routeKeys.all });
      queryClient.invalidateQueries({
        queryKey: routeKeys.detail(variables.id),
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to upload photo");
    },
  });
}

export function useDeleteRouteImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => routeApi.deleteImage(id),
    onSuccess: (_route, id) => {
      toast.success("Route photo removed");
      queryClient.invalidateQueries({ queryKey: routeKeys.all });
      queryClient.invalidateQueries({ queryKey: routeKeys.detail(id) });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to remove photo");
    },
  });
}

export function useDeleteRoute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => routeApi.delete(id),
    onSuccess: () => {
      toast.success("Route deleted");
      queryClient.invalidateQueries({ queryKey: routeKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete route");
    },
  });
}
