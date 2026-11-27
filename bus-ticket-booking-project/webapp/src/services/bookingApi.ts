// src/services/bookingApi.ts
import api from "./api";
import type {
  Booking,
  BookingFilters,
  BookingsResponse,
  BookingStatus,
  CreateBookingData,
  TicketVerification,
} from "@/types/booking";

export const bookingApi = {
  async create(payload: CreateBookingData): Promise<Booking> {
    const { data } = await api.post<{ data: Booking }>("/bookings", payload);
    return data.data;
  },

  async getMy(filters: BookingFilters = {}): Promise<BookingsResponse> {
    const { data } = await api.get<BookingsResponse>("/bookings/my", {
      params: filters,
    });
    return data;
  },

  async getOperator(filters: BookingFilters = {}): Promise<BookingsResponse> {
    const { data } = await api.get<BookingsResponse>("/bookings/operator", {
      params: filters,
    });
    return data;
  },

  async getById(id: string): Promise<Booking> {
    const { data } = await api.get<{ data: Booking }>(`/bookings/${id}`);
    return data.data;
  },

  async getTicket(id: string): Promise<Booking> {
    const { data } = await api.get<{ data: Booking }>(`/bookings/${id}/ticket`);
    return data.data;
  },

  async updateStatus(
    id: string,
    status: Extract<BookingStatus, "confirmed" | "cancelled">,
    cancellationReason?: string
  ): Promise<Booking> {
    const { data } = await api.patch<{ data: Booking }>(
      `/bookings/${id}/status`,
      { status, cancellationReason }
    );
    return data.data;
  },

  async markAsPaid(id: string): Promise<Booking> {
    const { data } = await api.patch<{ data: Booking }>(
      `/bookings/${id}/mark-paid`
    );
    return data.data;
  },

  // Public -- no token needed. This is what a scanned QR code resolves to.
  async verify(ticketRef: string): Promise<TicketVerification> {
    const { data } = await api.get<{ data: TicketVerification }>(
      `/bookings/verify/${ticketRef}`
    );
    return data.data;
  },
};
