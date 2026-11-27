// src/services/esewaService.ts
// Pure helpers for eSewa's ePay v2 API. No database, no Express -- just the
// payload and the signature, so the controller stays readable.
import crypto from "crypto";

const MERCHANT_ID: string = process.env.ESEWA_MERCHANT_ID || "EPAYTEST";
const SECRET_KEY: string = process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q";
const TEST_MODE: boolean =
  (process.env.ESEWA_TEST_MODE ?? "true").toLowerCase() !== "false";

const BASE_URL: string = TEST_MODE
  ? "https://rc-epay.esewa.com.np"
  : "https://epay.esewa.com.np";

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

export function esewaFormActionUrl(): string {
  return `${BASE_URL}/api/epay/main/v2/form`;
}

function statusUrl(transactionUuid: string, totalAmount: string): string {
  const params = new URLSearchParams({
    product_code: MERCHANT_ID,
    total_amount: totalAmount,
    transaction_uuid: transactionUuid,
  });
  return `${BASE_URL}/api/epay/transaction/status/?${params.toString()}`;
}

// The signature covers exactly these three fields, in exactly this order.
//
// THE TRAP: sign the same STRING you send. Sign "60" but send "60.00" and
// eSewa rejects it with ES104 "Invalid signature", which tells you nothing
// about the real cause. That is why total_amount is formatted once, below,
// and the same variable is used for both.
function sign(totalAmount: string, transactionUuid: string): string {
  const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${MERCHANT_ID}`;
  return crypto
    .createHmac("sha256", SECRET_KEY)
    .update(message)
    .digest("base64");
}

export function buildPayload(
  amount: number,
  transactionUuid: string,
  successUrl: string,
  failureUrl: string
): EsewaPayload {
  // One formatting, used for both the signature and the form field.
  const totalAmount: string = String(amount);

  return {
    amount: totalAmount,
    tax_amount: "0",
    total_amount: totalAmount,
    transaction_uuid: transactionUuid,
    product_code: MERCHANT_ID,
    product_service_charge: "0",
    product_delivery_charge: "0",
    success_url: successUrl,
    failure_url: failureUrl,
    signed_field_names: "total_amount,transaction_uuid,product_code",
    signature: sign(totalAmount, transactionUuid),
  };
}

// Never trust the browser's redirect alone -- anyone can navigate to the
// success URL by hand. Ask eSewa's server directly whether the transaction
// actually completed.
export async function verifyTransaction(
  transactionUuid: string,
  totalAmount: string
): Promise<boolean> {
  try {
    const response = await fetch(statusUrl(transactionUuid, totalAmount));

    if (!response.ok) {
      console.error(
        "eSewa status check returned HTTP",
        response.status,
        await response.text()
      );
      return false;
    }

    const data = (await response.json()) as { status?: string };
    return data.status === "COMPLETE";
  } catch (error: unknown) {
    console.error("eSewa status check failed:", error);
    return false;
  }
}

// eSewa sends its callback data as a base64-encoded JSON blob in ?data=.
export function decodeCallbackData(
  dataParam: string
): { transaction_uuid?: string; total_amount?: string; status?: string } | null {
  try {
    const json = Buffer.from(dataParam, "base64").toString("utf8");
    return JSON.parse(json);
  } catch (error: unknown) {
    console.error("Could not decode eSewa callback data:", error);
    return null;
  }
}
