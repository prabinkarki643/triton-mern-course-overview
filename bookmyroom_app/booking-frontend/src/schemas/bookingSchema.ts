// src/schemas/bookingSchema.ts
// Matches Lesson 25 section 25.12. Cross-field rule (`checkOut > checkIn`)
// via `refine` since single-field Zod rules can't compare two values.
import { z } from "zod";

export const bookingSchema = z
  .object({
    checkIn: z.string().min(1, "Check-in date required"),
    checkOut: z.string().min(1, "Check-out date required"),
    guests: z.coerce
      .number<string | number>()
      .int()
      .min(1, "At least 1 guest")
      .max(20, "Up to 20 guests"),
    // Zod 4 replaced the old `errorMap` option with plain `message`.
    paymentMethod: z.enum(["cod", "esewa"], {
      message: "Please select a payment method",
    }),
  })
  .refine((data) => new Date(data.checkOut) > new Date(data.checkIn), {
    message: "Check-out must be after check-in",
    path: ["checkOut"],
  });

// WHY TWO TYPES, AND WHY THE <string | number> ON THE COERCED FIELD
//
// A number input hands React a *string* while you type. z.coerce turns
// that into a real number on submit -- so the shape going IN and the shape
// coming OUT are genuinely different, and one type cannot describe both.
//
//   z.input  -> { guests: string | number }   what the form holds
//   z.output -> { guests: number }            what you get on submit
//
// z.infer is an alias for z.output, so a single `useForm<BookingFormData>`
// claims the form holds a number while you are typing. It does not, and
// TypeScript rejects the resolver. Forms therefore use three generics:
// useForm<Input, unknown, Output>.
//
// Writing z.coerce.number<string | number>() rather than a bare
// z.coerce.number() is what makes the input type usable. A bare one has an
// input type of `unknown`, and `unknown` cannot be handed to <Input value>.
// Stating what the field really receives keeps the whole chain honest.
export type BookingFormInput = z.input<typeof bookingSchema>;
export type BookingFormData = z.output<typeof bookingSchema>;
