// src/schemas/bookingSchema.ts
import { z } from "zod";

// Must match the backend's MAX_SEATS_PER_BOOKING.
export const MAX_SEATS_PER_BOOKING = 6;

export const passengerSchema = z.object({
  name: z
    .string()
    .min(2, "Passenger name must be at least 2 characters")
    .max(50, "Passenger name must be under 50 characters"),
  phone: z
    .string()
    .min(7, "Please enter a valid phone number")
    .max(20, "Please enter a valid phone number"),
  // Empty optional number fields arrive as "", which coerces to 0 -- so an
  // unfilled age must stay allowed rather than failing a min(1).
  age: z.coerce
    .number()
    .int("Age must be a whole number")
    .min(0, "Age cannot be negative")
    .max(120, "That age looks wrong")
    .optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
});

export const bookingFormSchema = z.object({
  passengers: z
    .array(passengerSchema)
    .min(1, "Enter details for at least one passenger")
    .max(MAX_SEATS_PER_BOOKING, "Too many passengers"),
  paymentMethod: z.enum(["cod", "esewa"], {
    message: "Choose how you would like to pay",
  }),
});

// TWO types, not one, and this matters for every form with a number in it.
//
// z.coerce.number() accepts `unknown` and produces a number, because an
// <input> always hands over a string. So the schema's INPUT type (what the
// form fields hold) and its OUTPUT type (what you get after validation)
// genuinely differ.
//
// React Hook Form models that with three generics:
//   useForm<BookingFormInput, unknown, BookingFormData>
// and then handleSubmit gives the parsed output. Declaring only
// useForm<BookingFormData> makes the resolver's types disagree with the
// field types, and the error TypeScript prints about it is forty lines long.
export type BookingFormInput = z.input<typeof bookingFormSchema>;
export type BookingFormData = z.output<typeof bookingFormSchema>;

// The selected SEATS are deliberately not in this schema. They are not a
// form field -- they are state owned by the seat map, and the submit handler
// checks them before it runs. Trying to model a seat grid as a Zod field
// fights both libraries.

export const tripSearchSchema = z.object({
  from: z.string().min(1, "Where are you travelling from?"),
  to: z.string().min(1, "Where are you travelling to?"),
  date: z.string().min(1, "Choose a travel date"),
});

// No numbers in this one, so input and output are identical and one type
// is enough.
export type TripSearchFormData = z.infer<typeof tripSearchSchema>;
