// src/validators/trip.validator.ts
import { body, param, query } from "express-validator";
import { BUS_TYPES } from "../models/Bus";
import { TRIP_STATUSES } from "../models/Trip";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const tripIdParam = param("id")
  .isMongoId()
  .withMessage("Invalid trip ID format");

export const tripIdValidator = [tripIdParam];

export const createTripValidator = [
  body("bus")
    .exists({ checkFalsy: true })
    .withMessage("Bus is required")
    .bail()
    .isMongoId()
    .withMessage("Valid bus ID required"),

  body("busRoute")
    .exists({ checkFalsy: true })
    .withMessage("Route is required")
    .bail()
    .isMongoId()
    .withMessage("Valid route ID required"),

  body("departureDate")
    .exists({ checkFalsy: true })
    .withMessage("Departure date is required")
    .bail()
    .isISO8601()
    .withMessage("Valid departure date required")
    .toDate(),

  body("departureTime")
    .exists({ checkFalsy: true })
    .withMessage("Departure time is required")
    .bail()
    .matches(TIME_PATTERN)
    .withMessage("Departure time must be in HH:MM 24-hour format"),

  body("arrivalTime")
    .exists({ checkFalsy: true })
    .withMessage("Arrival time is required")
    .bail()
    .matches(TIME_PATTERN)
    .withMessage("Arrival time must be in HH:MM 24-hour format"),

  body("fare")
    .exists({ checkFalsy: true })
    .withMessage("Fare is required")
    .bail()
    .isFloat({ min: 0 })
    .withMessage("Fare cannot be negative")
    .toFloat(),
];

export const updateTripValidator = [
  tripIdParam,

  body("bus").optional().isMongoId().withMessage("Valid bus ID required"),
  body("busRoute").optional().isMongoId().withMessage("Valid route ID required"),

  body("departureDate")
    .optional()
    .isISO8601()
    .withMessage("Valid departure date required")
    .toDate(),

  body("departureTime")
    .optional()
    .matches(TIME_PATTERN)
    .withMessage("Departure time must be in HH:MM 24-hour format"),

  body("arrivalTime")
    .optional()
    .matches(TIME_PATTERN)
    .withMessage("Arrival time must be in HH:MM 24-hour format"),

  body("fare")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Fare cannot be negative")
    .toFloat(),
];

export const updateTripStatusValidator = [
  tripIdParam,
  body("status")
    .exists({ checkFalsy: true })
    .withMessage("Status is required")
    .bail()
    .isIn(TRIP_STATUSES)
    .withMessage(`Status must be one of: ${TRIP_STATUSES.join(", ")}`),
];

// GET /api/trips -- the public search. Every filter is optional so an empty
// query returns everything upcoming.
export const listTripsValidator = [
  query("from").optional().trim(),
  query("to").optional().trim(),

  query("date")
    .optional()
    .isISO8601()
    .withMessage("Date must be a valid date")
    .toDate(),

  query("busType")
    .optional()
    .isIn(BUS_TYPES)
    .withMessage(`Bus type must be one of: ${BUS_TYPES.join(", ")}`),

  query("minFare")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum fare cannot be negative")
    .toFloat(),

  query("maxFare")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Maximum fare cannot be negative")
    .toFloat(),

  query("status")
    .optional()
    .isIn(TRIP_STATUSES)
    .withMessage(`Status must be one of: ${TRIP_STATUSES.join(", ")}`),

  query("sort")
    .optional()
    .isIn(["departure_asc", "departure_desc", "fare_asc", "fare_desc"])
    .withMessage("Invalid sort option"),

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
