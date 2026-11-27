// src/hooks/useTrips.ts
"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { tripApi } from "@/services/tripApi";
import type {
  CreateTripData,
  TripFilters,
  TripStatus,
  UpdateTripData,
} from "@/types/trip";

export const tripKeys = {
  all: ["trips"] as const,
  searches: () => [...tripKeys.all, "search"] as const,
  search: (filters: TripFilters) => [...tripKeys.searches(), filters] as const,
  mine: (filters: TripFilters) => [...tripKeys.all, "mine", filters] as const,
  details: () => [...tripKeys.all, "detail"] as const,
  detail: (id: string) => [...tripKeys.details(), id] as const,
};

export function useTripSearch(filters: TripFilters = {}, enabled = true) {
  return useQuery({
    queryKey: tripKeys.search(filters),
    queryFn: () => tripApi.search(filters),
    enabled,
    placeholderData: (previousData) => previousData,
  });
}

export function useMyTrips(filters: TripFilters = {}) {
  return useQuery({
    queryKey: tripKeys.mine(filters),
    queryFn: () => tripApi.getMine(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useTrip(id: string) {
  return useQuery({
    queryKey: tripKeys.detail(id),
    queryFn: () => tripApi.getById(id),
    enabled: !!id,
    // Seat availability goes stale the moment somebody else books. Short
    // staleTime so reopening a trip shows a current seat map rather than a
    // cached one that offers seats already gone.
    staleTime: 10 * 1000,
  });
}

export function useCreateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTripData) => tripApi.create(payload),
    onSuccess: () => {
      toast.success("Trip scheduled");
      queryClient.invalidateQueries({ queryKey: tripKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to schedule trip");
    },
  });
}

export function useUpdateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTripData }) =>
      tripApi.update(id, payload),
    onSuccess: (_trip, variables) => {
      toast.success("Trip updated");
      queryClient.invalidateQueries({ queryKey: tripKeys.all });
      queryClient.invalidateQueries({
        queryKey: tripKeys.detail(variables.id),
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update trip");
    },
  });
}

export function useUpdateTripStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TripStatus }) =>
      tripApi.updateStatus(id, status),
    onSuccess: (_trip, variables) => {
      toast.success(
        variables.status === "cancelled"
          ? "Trip cancelled, and its bookings with it"
          : "Trip updated"
      );
      queryClient.invalidateQueries({ queryKey: tripKeys.all });
      // Cancelling a trip cancels its bookings, so those lists are stale too.
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update trip");
    },
  });
}

export function useDeleteTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => tripApi.delete(id),
    onSuccess: () => {
      toast.success("Trip deleted");
      queryClient.invalidateQueries({ queryKey: tripKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete trip");
    },
  });
}
