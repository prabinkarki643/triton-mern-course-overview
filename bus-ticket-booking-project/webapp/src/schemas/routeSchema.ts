// src/schemas/routeSchema.ts
import { z } from "zod";

export const routeFormSchema = z
  .object({
    origin: z
      .string()
      .min(2, "Origin must be at least 2 characters")
      .max(60, "Origin must be under 60 characters"),
    destination: z
      .string()
      .min(2, "Destination must be at least 2 characters")
      .max(60, "Destination must be under 60 characters"),
    distanceKm: z.coerce
      .number()
      .min(1, "Distance must be at least 1 km")
      .max(5000, "That distance looks wrong"),
    durationHours: z.coerce
      .number()
      .min(0.5, "Duration must be at least half an hour")
      .max(72, "Duration must be 72 hours or less"),
  })
  .refine(
    (data) =>
      data.origin.trim().toLowerCase() !==
      data.destination.trim().toLowerCase(),
    {
      message: "Destination must be different from the origin",
      path: ["destination"],
    }
  );

// Input and output differ because the number fields are coerced -- see the
// long note in bookingSchema.ts. Forms use
// useForm<RouteFormInput, unknown, RouteFormData>.
export type RouteFormInput = z.input<typeof routeFormSchema>;
export type RouteFormData = z.output<typeof routeFormSchema>;
