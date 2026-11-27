// src/schemas/tripSchema.ts
import { z } from "zod";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const tripFormSchema = z.object({
  bus: z.string().min(1, "Choose a bus"),
  busRoute: z.string().min(1, "Choose a route"),
  departureDate: z.string().min(1, "Choose a departure date"),
  departureTime: z
    .string()
    .regex(TIME_PATTERN, "Use 24-hour time, for example 07:30"),
  arrivalTime: z
    .string()
    .regex(TIME_PATTERN, "Use 24-hour time, for example 14:00"),
  fare: z.coerce
    .number()
    .min(0, "Fare cannot be negative")
    .max(100000, "That fare looks wrong"),
});

export type TripFormInput = z.input<typeof tripFormSchema>;
export type TripFormData = z.output<typeof tripFormSchema>;

// Note what is NOT validated here: that arrivalTime is after departureTime.
// An overnight bus leaving at 21:00 and arriving at 06:00 is perfectly
// normal, so the two times genuinely cannot be compared without knowing the
// journey length.
