// src/hooks/useBookings.ts
"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { bookingApi } from "@/services/bookingApi";
import type {
  BookingFilters,
  BookingStatus,
  CreateBookingData,
} from "@/types/booking";

export const bookingKeys = {
  all: ["bookings"] as const,
  myLists: () => [...bookingKeys.all, "my"] as const,
  myList: (filters: BookingFilters) =>
    [...bookingKeys.myLists(), filters] as const,
  operatorLists: () => [...bookingKeys.all, "operator"] as const,
  operatorList: (filters: BookingFilters) =>
    [...bookingKeys.operatorLists(), filters] as const,
  details: () => [...bookingKeys.all, "detail"] as const,
  detail: (id: string) => [...bookingKeys.details(), id] as const,
  ticket: (id: string) => [...bookingKeys.all, "ticket", id] as const,
  verify: (ref: string) => [...bookingKeys.all, "verify", ref] as const,
};

export function useMyBookings(filters: BookingFilters = {}) {
  return useQuery({
    queryKey: bookingKeys.myList(filters),
    queryFn: () => bookingApi.getMy(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useOperatorBookings(filters: BookingFilters = {}) {
  return useQuery({
    queryKey: bookingKeys.operatorList(filters),
    queryFn: () => bookingApi.getOperator(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useBooking(id: string) {
  return useQuery({
    queryKey: bookingKeys.detail(id),
    queryFn: () => bookingApi.getById(id),
    enabled: !!id,
  });
}

export function useBookingTicket(id: string) {
  return useQuery({
    queryKey: bookingKeys.ticket(id),
    queryFn: () => bookingApi.getTicket(id),
    enabled: !!id,
  });
}

// Public -- what the /tickets/<ref> page uses. retry: false so a bad
// reference shows "not found" immediately instead of after three attempts.
export function useVerifyTicket(ticketRef: string) {
  return useQuery({
    queryKey: bookingKeys.verify(ticketRef),
    queryFn: () => bookingApi.verify(ticketRef),
    enabled: !!ticketRef,
    retry: false,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBookingData) => bookingApi.create(payload),
    onSuccess: (_booking, variables) => {
      toast.success("Seats reserved -- the operator will confirm shortly");
      queryClient.invalidateQueries({ queryKey: bookingKeys.myLists() });
      // The trip's bookedSeats just changed, so its seat map is stale.
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      void variables;
    },
    onError: (error: Error) => {
      // A 409 from the seat race arrives here with the server's own wording:
      // "One or more of those seats has just been taken."
      toast.error(error.message || "Failed to book seats");
    },
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
      cancellationReason,
    }: {
      id: string;
      status: Extract<BookingStatus, "confirmed" | "cancelled">;
      cancellationReason?: string;
    }) => bookingApi.updateStatus(id, status, cancellationReason),
    onSuccess: (_booking, variables) => {
      toast.success(
        variables.status === "confirmed"
          ? "Booking confirmed"
          : "Booking cancelled"
      );
      // The same booking appears in the customer's list and the operator's,
      // so invalidate the top-level key and let every slice refresh.
      queryClient.invalidateQueries({ queryKey: bookingKeys.all });
      // Cancelling released the seats.
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update booking");
    },
  });
}

export function useMarkBookingPaid() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => bookingApi.markAsPaid(id),
    onSuccess: () => {
      toast.success("Cash recorded, booking confirmed");
      queryClient.invalidateQueries({ queryKey: bookingKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to record payment");
    },
  });
}
