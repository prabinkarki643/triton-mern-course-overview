// src/lib/esewa.ts
// eSewa's ePay v2 expects a real form POST, not a fetch and not a redirect.
// So we build a hidden form, fill it with the signed payload the API gave
// us, and submit it -- which navigates the browser to eSewa.
//
// It cannot be a fetch: the customer has to END UP on eSewa's page to log in
// and authorise the payment. A fetch would retrieve the HTML and leave them
// looking at our page.
import type { EsewaPayload } from "@/types/payment";

export function submitEsewaForm(
  paymentUrl: string,
  payload: EsewaPayload
): void {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = paymentUrl;

  // Every field must be sent exactly as the server signed it. Do not
  // reformat the amounts here -- signing "2400" and sending "2400.00" is
  // the classic cause of eSewa's ES104 "invalid signature".
  Object.entries(payload).forEach(([name, value]) => {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = String(value);
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
}
