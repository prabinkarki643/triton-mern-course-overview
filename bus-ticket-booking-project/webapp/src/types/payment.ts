// src/types/payment.ts

// The exact field names eSewa's form expects. They are snake_case because
// eSewa chose them, not because we did -- do not rename them to match the
// rest of the codebase or the signature check fails.
export interface EsewaPayload {
  amount: string;
  tax_amount: string;
  total_amount: string;
  transaction_uuid: string;
  product_code: string;
  product_service_charge: string;
  product_delivery_charge: string;
  success_url: string;
  failure_url: string;
  signed_field_names: string;
  signature: string;
}

export interface InitiateEsewaResponse {
  paymentUrl: string;
  payload: EsewaPayload;
}
