// src/services/paymentApi.ts
import api from "./api";
import type { InitiateEsewaResponse } from "@/types/payment";

export const paymentApi = {
  async initiateEsewa(bookingId: string): Promise<InitiateEsewaResponse> {
    const { data } = await api.post<{ data: InitiateEsewaResponse }>(
      "/payments/initiate",
      { bookingId }
    );
    return data.data;
  },
};
