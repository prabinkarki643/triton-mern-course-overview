// src/schemas/busSchema.ts
import { z } from "zod";
import { BUS_TYPES, SEAT_PATTERNS } from "@/types/bus";
import { MAX_ROWS, maxLastRowSeats } from "@/lib/seat-map";

export const busFormSchema = z
  .object({
    busNumber: z
      .string()
      .min(2, "Bus number must be at least 2 characters")
      .max(20, "Bus number must be under 20 characters"),
    busType: z.enum(BUS_TYPES, {
      message: "Choose a bus type",
    }),
    pattern: z.enum(SEAT_PATTERNS, {
      message: "Choose a seating layout",
    }),
    rows: z.coerce
      .number()
      .int("Rows must be a whole number")
      .min(1, "A bus must have at least 1 row")
      .max(MAX_ROWS, `A bus cannot have more than ${MAX_ROWS} rows`),
    // An empty number input gives "", which coerces to 0. Treating 0 as
    // "not set" keeps the field genuinely optional.
    lastRowSeats: z.coerce
      .number()
      .int("Back row seats must be a whole number")
      .min(0)
      .max(6, "Back row seats must be 6 or fewer")
      .optional(),
    amenities: z.array(z.string()).optional(),
  })
  // The cap depends on the pattern, so it has to be a cross-field rule --
  // the same check the API makes, so the user hears about it before they
  // submit rather than after.
  .refine(
    (data) =>
      !data.lastRowSeats ||
      data.lastRowSeats <= maxLastRowSeats(data.pattern),
    {
      message: "That is more seats than the back row can hold for this layout",
      path: ["lastRowSeats"],
    }
  );

export type BusFormInput = z.input<typeof busFormSchema>;
export type BusFormData = z.output<typeof busFormSchema>;
