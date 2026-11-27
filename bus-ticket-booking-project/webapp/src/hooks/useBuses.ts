// src/hooks/useBuses.ts
"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { busApi } from "@/services/busApi";
import type { BusFilters, UpdateBusData } from "@/types/bus";

export const busKeys = {
  all: ["buses"] as const,
  lists: () => [...busKeys.all, "list"] as const,
  list: (filters: BusFilters) => [...busKeys.lists(), filters] as const,
  mine: (filters: BusFilters) => [...busKeys.all, "mine", filters] as const,
  details: () => [...busKeys.all, "detail"] as const,
  detail: (id: string) => [...busKeys.details(), id] as const,
};

export function useBuses(filters: BusFilters = {}) {
  return useQuery({
    queryKey: busKeys.list(filters),
    queryFn: () => busApi.getAll(filters),
    // Keep the previous page on screen while the next one loads, instead of
    // flashing an empty table.
    placeholderData: (previousData) => previousData,
  });
}

export function useMyBuses(filters: BusFilters = {}) {
  return useQuery({
    queryKey: busKeys.mine(filters),
    queryFn: () => busApi.getMine(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useBus(id: string) {
  return useQuery({
    queryKey: busKeys.detail(id),
    queryFn: () => busApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateBus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => busApi.create(formData),
    onSuccess: () => {
      toast.success("Bus added");
      queryClient.invalidateQueries({ queryKey: busKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to add bus");
    },
  });
}

export function useUpdateBus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBusData }) =>
      busApi.update(id, payload),
    onSuccess: (_bus, variables) => {
      toast.success("Bus updated");
      queryClient.invalidateQueries({ queryKey: busKeys.all });
      queryClient.invalidateQueries({ queryKey: busKeys.detail(variables.id) });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update bus");
    },
  });
}

export function useAddBusImages() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      busApi.addImages(id, formData),
    onSuccess: (_bus, variables) => {
      toast.success("Photos uploaded");
      queryClient.invalidateQueries({ queryKey: busKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: busKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to upload photos");
    },
  });
}

export function useDeleteBusImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, imageName }: { id: string; imageName: string }) =>
      busApi.deleteImage(id, imageName),
    onSuccess: (_bus, variables) => {
      toast.success("Photo removed");
      queryClient.invalidateQueries({ queryKey: busKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: busKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to remove photo");
    },
  });
}

export function useDeleteBus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => busApi.delete(id),
    onSuccess: () => {
      toast.success("Bus deleted");
      queryClient.invalidateQueries({ queryKey: busKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete bus");
    },
  });
}
