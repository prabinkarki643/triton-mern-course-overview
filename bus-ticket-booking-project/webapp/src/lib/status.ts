// src/lib/status.ts
// Status presentation, in one place: the badge variant, the label, and the
// icon.
//
// The icon is not decoration. Booking status is also plotted on the operator
// dashboard, and the reserved status colours include one (warning) that sits
// below 3:1 on a light surface by design. Pairing every status with an icon
// and a label means the colour never carries the meaning on its own -- which
// is what makes the chart readable to a colourblind user, in print, and in
// forced-colours mode.
import { Ban, CircleCheck, CircleX, Clock, CreditCard } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type {
  BookingStatus,
  PaymentMethod,
  PaymentStatus,
} from "@/types/booking";
import type { TripStatus } from "@/types/trip";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export const bookingStatusVariant: Record<BookingStatus, BadgeVariant> = {
  pending: "secondary",
  confirmed: "default",
  cancelled: "destructive",
};

export const bookingStatusLabel: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
};

export const bookingStatusIcon: Record<BookingStatus, LucideIcon> = {
  pending: Clock,
  confirmed: CircleCheck,
  cancelled: CircleX,
};

// The chart tokens, so a bar and its badge agree. These are the reserved
// status colours from globals.css -- never a series colour.
export const bookingStatusColorVar: Record<BookingStatus, string> = {
  pending: "var(--chart-status-warning)",
  confirmed: "var(--chart-status-good)",
  cancelled: "var(--chart-status-critical)",
};

export const paymentStatusVariant: Record<PaymentStatus, BadgeVariant> = {
  paid: "default",
  pending: "secondary",
  failed: "destructive",
};

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  paid: "Paid",
  pending: "Unpaid",
  failed: "Payment failed",
};

export const paymentStatusIcon: Record<PaymentStatus, LucideIcon> = {
  paid: CircleCheck,
  pending: Clock,
  failed: CircleX,
};

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  cod: "Cash on boarding",
  esewa: "eSewa",
};

export const paymentMethodIcon: Record<PaymentMethod, LucideIcon> = {
  cod: CreditCard,
  esewa: CreditCard,
};

export const tripStatusVariant: Record<TripStatus, BadgeVariant> = {
  scheduled: "default",
  departed: "secondary",
  completed: "outline",
  cancelled: "destructive",
};

export const tripStatusIcon: Record<TripStatus, LucideIcon> = {
  scheduled: CircleCheck,
  departed: Clock,
  completed: CircleCheck,
  cancelled: Ban,
};
