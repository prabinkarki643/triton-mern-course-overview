// src/hooks/usePayments.ts
"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { paymentApi } from "@/services/paymentApi";
import { submitEsewaForm } from "@/lib/esewa";

export function useInitiateEsewaPayment() {
  return useMutation({
    mutationFn: (bookingId: string) => paymentApi.initiateEsewa(bookingId),
    onSuccess: (data) => {
      // No toast and no navigation -- the browser is about to leave this app
      // entirely for eSewa's payment page.
      submitEsewaForm(data.paymentUrl, data.payload);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to start payment");
    },
  });
}
