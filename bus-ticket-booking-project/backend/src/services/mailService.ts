// src/services/mailService.ts
// Every email the app sends. Each template is a function returning
// { subject, html } so the wording lives in one place.
//
// Note `escape` below and its use on every interpolated value. A passenger
// name goes straight into an HTML email body -- without escaping, someone
// called `<script>` would be injecting markup into the operator's inbox.
import { getMailer } from "../config/mail";

interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendMail({
  to,
  subject,
  html,
  text,
}: SendMailOptions): Promise<void> {
  const { transporter, from } = getMailer();

  await transporter.sendMail({
    from,
    to,
    subject,
    html,
    text: text ?? stripHtml(html),
  });
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Never interpolate raw user input into an HTML email body.
function escape(value: string | number | undefined): string {
  if (value === undefined || value === null) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtDate(value: Date | string): string {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function fmtNpr(amount: number): string {
  return `Rs ${amount.toLocaleString("en-GB")}`;
}

const shell = (heading: string, body: string): string => `
  <div style="font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#18181b">
    <h1 style="font-size:20px;margin:0 0 16px">${heading}</h1>
    ${body}
    <hr style="border:none;border-top:1px solid #e4e4e7;margin:24px 0" />
    <p style="font-size:12px;color:#71717a;margin:0">
      BookBusTicket &mdash; this is a teaching project, not a real bus company.
    </p>
  </div>
`;

const row = (label: string, value: string): string => `
  <tr>
    <td style="padding:6px 12px 6px 0;color:#71717a;font-size:14px">${label}</td>
    <td style="padding:6px 0;font-size:14px;font-weight:600">${value}</td>
  </tr>
`;

// --- OTP ------------------------------------------------------------------

interface OtpEmailParams {
  code: string;
  purpose: "password_reset" | "email_verify";
  ttlMinutes: number;
}

export function otpEmail({ code, purpose, ttlMinutes }: OtpEmailParams): {
  subject: string;
  html: string;
} {
  const isReset = purpose === "password_reset";
  const subject = isReset
    ? "Your password reset code"
    : "Verify your email address";

  const html = shell(
    subject,
    `
    <p style="font-size:14px;line-height:1.6;margin:0 0 16px">
      ${
        isReset
          ? "Use this code to set a new password."
          : "Use this code to confirm your email address."
      }
    </p>
    <p style="font-size:32px;letter-spacing:6px;font-weight:700;margin:0 0 16px">${escape(
      code
    )}</p>
    <p style="font-size:14px;color:#71717a;margin:0">
      It expires in ${ttlMinutes} minutes and can only be used once.
      If you did not request it, you can ignore this email.
    </p>
  `
  );

  return { subject, html };
}

// --- Bookings -------------------------------------------------------------

export interface BookingMailTrip {
  origin: string;
  destination: string;
  departureDate: Date | string;
  departureTime: string;
  busNumber: string;
}

interface BookingCreatedOperatorParams {
  operatorName: string;
  customerName: string;
  customerEmail: string;
  trip: BookingMailTrip;
  seats: string[];
  totalPrice: number;
  ticketRef: string;
}

export function bookingCreatedOperatorEmail({
  operatorName,
  customerName,
  customerEmail,
  trip,
  seats,
  totalPrice,
  ticketRef,
}: BookingCreatedOperatorParams): { subject: string; html: string } {
  const subject = `New booking: ${trip.origin} to ${trip.destination} (${ticketRef})`;

  const html = shell(
    "You have a new booking",
    `
    <p style="font-size:14px;line-height:1.6;margin:0 0 16px">
      Hello ${escape(operatorName)}, ${escape(
        customerName
      )} has booked seats on one of your trips.
    </p>
    <table style="border-collapse:collapse;margin:0 0 16px">
      ${row("Reference", escape(ticketRef))}
      ${row("Route", `${escape(trip.origin)} &rarr; ${escape(trip.destination)}`)}
      ${row("Departs", `${fmtDate(trip.departureDate)} at ${escape(trip.departureTime)}`)}
      ${row("Bus", escape(trip.busNumber))}
      ${row("Seats", escape(seats.join(", ")))}
      ${row("Total", fmtNpr(totalPrice))}
      ${row("Customer", `${escape(customerName)} (${escape(customerEmail)})`)}
    </table>
    <p style="font-size:14px;color:#71717a;margin:0">
      Confirm or cancel it from your operator dashboard.
    </p>
  `
  );

  return { subject, html };
}

interface BookingStatusParams {
  customerName: string;
  status: "confirmed" | "cancelled";
  reason?: string;
  trip: BookingMailTrip;
  seats: string[];
  ticketRef: string;
}

export function bookingStatusUpdatedCustomerEmail({
  customerName,
  status,
  reason,
  trip,
  seats,
  ticketRef,
}: BookingStatusParams): { subject: string; html: string } {
  const confirmed = status === "confirmed";
  const subject = confirmed
    ? `Booking confirmed: ${ticketRef}`
    : `Booking cancelled: ${ticketRef}`;

  const html = shell(
    confirmed ? "Your booking is confirmed" : "Your booking was cancelled",
    `
    <p style="font-size:14px;line-height:1.6;margin:0 0 16px">
      Hello ${escape(customerName)}, ${
        confirmed
          ? "your seats are reserved. Show your ticket QR code when boarding."
          : "unfortunately this booking has been cancelled."
      }
    </p>
    <table style="border-collapse:collapse;margin:0 0 16px">
      ${row("Reference", escape(ticketRef))}
      ${row("Route", `${escape(trip.origin)} &rarr; ${escape(trip.destination)}`)}
      ${row("Departs", `${fmtDate(trip.departureDate)} at ${escape(trip.departureTime)}`)}
      ${row("Seats", escape(seats.join(", ")))}
      ${reason ? row("Reason", escape(reason)) : ""}
    </table>
  `
  );

  return { subject, html };
}

interface PaymentReceivedParams {
  name: string;
  ticketRef: string;
  totalPrice: number;
  transactionId?: string;
  trip: BookingMailTrip;
  seats: string[];
  forOperator?: boolean;
}

export function bookingPaymentReceivedEmail({
  name,
  ticketRef,
  totalPrice,
  transactionId,
  trip,
  seats,
  forOperator = false,
}: PaymentReceivedParams): { subject: string; html: string } {
  const subject = forOperator
    ? `Payment received: ${ticketRef}`
    : `Payment receipt: ${ticketRef}`;

  const html = shell(
    forOperator ? "A booking has been paid" : "Thank you, payment received",
    `
    <p style="font-size:14px;line-height:1.6;margin:0 0 16px">
      Hello ${escape(name)}, ${fmtNpr(totalPrice)} has been paid${
        forOperator ? " for the booking below." : "."
      }
    </p>
    <table style="border-collapse:collapse;margin:0 0 16px">
      ${row("Reference", escape(ticketRef))}
      ${row("Route", `${escape(trip.origin)} &rarr; ${escape(trip.destination)}`)}
      ${row("Departs", `${fmtDate(trip.departureDate)} at ${escape(trip.departureTime)}`)}
      ${row("Seats", escape(seats.join(", ")))}
      ${row("Amount", fmtNpr(totalPrice))}
      ${transactionId ? row("Transaction", escape(transactionId)) : ""}
    </table>
  `
  );

  return { subject, html };
}
