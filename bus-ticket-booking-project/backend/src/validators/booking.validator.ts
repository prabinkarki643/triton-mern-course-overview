// src/validators/booking.validator.ts
import { body, param, query } from "express-validator";

const bookingIdParam = param("id")
  .isMongoId()
  .withMessage("Invalid booking ID format");

export const bookingIdValidator = [bookingIdParam];

// Six seats per booking. An arbitrary limit, but an unbounded one lets a
// single request hold an entire coach.
export const MAX_SEATS_PER_BOOKING = 6;

// Seat labels this app can generate: a row letter then a 1-based index.
const SEAT_PATTERN = /^[A-Z]\d{1,2}$/;

export const createBookingValidator = [
  body("trip")
    .exists({ checkFalsy: true })
    .withMessage("Trip is required")
    .bail()
    .isMongoId()
    .withMessage("Valid trip ID required"),

  body("seats")
    .isArray({ min: 1, max: MAX_SEATS_PER_BOOKING })
    .withMessage(`Select between 1 and ${MAX_SEATS_PER_BOOKING} seats`)
    .bail()
    .custom((seats: unknown[]) => {
      const bad = seats.find(
        (s) => typeof s !== "string" || !SEAT_PATTERN.test(s)
      );
      if (bad !== undefined) {
        throw new Error(`"${String(bad)}" is not a valid seat number`);
      }
      // Booking the same seat twice in one request would charge twice for one
      // place, and $addToSet would silently de-duplicate it.
      const unique = new Set(seats as string[]);
      if (unique.size !== seats.length) {
        throw new Error("The same seat was selected more than once");
      }
      return true;
    }),

  body("passengers")
    .isArray({ min: 1, max: MAX_SEATS_PER_BOOKING })
    .withMessage("Passenger details are required")
    .bail()
    // Cross-field: one named passenger per seat.
    .custom((passengers: unknown[], { req }) => {
      const seats = req.body?.seats;
      if (Array.isArray(seats) && passengers.length !== seats.length) {
        throw new Error("Enter details for every passenger");
      }
      return true;
    }),

  body("passengers.*.name")
    .exists({ checkFalsy: true })
    .withMessage("Passenger name is required")
    .bail()
    .isLength({ min: 2, max: 50 })
    .withMessage("Passenger name must be between 2 and 50 characters")
    .trim(),

  body("passengers.*.phone")
    .exists({ checkFalsy: true })
    .withMessage("Passenger phone is required")
    .bail()
    .isLength({ min: 7, max: 20 })
    .withMessage("Please provide a valid phone number")
    .trim(),

  body("passengers.*.age")
    .optional({ values: "falsy" })
    .isInt({ min: 0, max: 120 })
    .withMessage("Age must be realistic")
    .toInt(),

  body("passengers.*.gender")
    .optional({ values: "falsy" })
    .isIn(["male", "female", "other"])
    .withMessage("Gender must be male, female or other"),

  body("paymentMethod")
    .exists({ checkFalsy: true })
    .withMessage("Payment method is required")
    .bail()
    .isIn(["cod", "esewa"])
    .withMessage("Payment method must be cod or esewa"),
];

export const updateBookingStatusValidator = [
  bookingIdParam,
  body("status")
    .exists({ checkFalsy: true })
    .withMessage("Status is required")
    .bail()
    .isIn(["confirmed", "cancelled"])
    .withMessage("Status must be confirmed or cancelled"),

  body("cancellationReason")
    .optional()
    .isLength({ max: 500 })
    .withMessage("Reason cannot exceed 500 characters")
    .trim(),
];

export const listBookingsValidator = [
  query("status")
    .optional()
    .isIn(["pending", "confirmed", "cancelled"])
    .withMessage("Status must be pending, confirmed or cancelled"),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be 1 or more")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),
];

// GET /api/bookings/verify/:ticketRef -- public, hit by the QR code
export const ticketRefValidator = [
  param("ticketRef")
    .matches(/^BUS-[A-Z0-9]{6}$/i)
    .withMessage("Invalid ticket reference"),
];
