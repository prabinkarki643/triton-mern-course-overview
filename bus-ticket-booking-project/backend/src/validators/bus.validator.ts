// src/validators/bus.validator.ts
import { body, param, query } from "express-validator";
import { BUS_TYPES } from "../models/Bus";
import { MAX_ROWS, SEAT_PATTERNS, maxLastRowSeats } from "../utils/seatMap";
import type { SeatPattern } from "../utils/seatMap";

const busIdParam = param("id").isMongoId().withMessage("Invalid bus ID format");

export const busIdValidator = [busIdParam];

// Images arrive as multipart, so amenities arrive as a JSON string in a text
// field rather than a real array. The controller parses it; here we only
// check it is present and parseable.
const amenitiesBody = body("amenities")
  .optional()
  .custom((value: unknown) => {
    if (Array.isArray(value)) return true;
    if (typeof value !== "string") {
      throw new Error("Amenities must be a list");
    }
    try {
      const parsed = JSON.parse(value);
      if (!Array.isArray(parsed)) throw new Error();
      return true;
    } catch {
      throw new Error("Amenities must be a JSON array of strings");
    }
  });

const seatLayoutBody = [
  body("seatLayout.pattern")
    .exists({ checkFalsy: true })
    .withMessage("Seat pattern is required")
    .bail()
    .isIn(SEAT_PATTERNS)
    .withMessage(`Seat pattern must be one of: ${SEAT_PATTERNS.join(", ")}`),

  body("seatLayout.rows")
    .exists({ checkFalsy: true })
    .withMessage("Number of rows is required")
    .bail()
    .isInt({ min: 1, max: MAX_ROWS })
    .withMessage(`Rows must be between 1 and ${MAX_ROWS}`)
    .toInt(),

  body("seatLayout.lastRowSeats")
    .optional({ values: "falsy" })
    .isInt({ min: 1, max: 6 })
    .withMessage("Back row seats must be between 1 and 6")
    .toInt()
    // Cross-field: the back row can hold one more than the pattern, because
    // the aisle itself becomes a seat. Checked here as well as in the model
    // so the client gets a field-level message rather than a bare 400.
    .custom((value: number, { req }) => {
      const pattern = req.body?.seatLayout?.pattern as SeatPattern | undefined;
      if (!pattern || !SEAT_PATTERNS.includes(pattern)) return true;
      const cap = maxLastRowSeats(pattern);
      if (value > cap) {
        throw new Error(`A ${pattern} bus can have at most ${cap} back-row seats`);
      }
      return true;
    }),
];

export const createBusValidator = [
  body("busNumber")
    .exists({ checkFalsy: true })
    .withMessage("Bus number is required")
    .bail()
    .isLength({ min: 2, max: 20 })
    .withMessage("Bus number must be between 2 and 20 characters")
    .trim(),

  body("busType")
    .exists({ checkFalsy: true })
    .withMessage("Bus type is required")
    .bail()
    .isIn(BUS_TYPES)
    .withMessage(`Bus type must be one of: ${BUS_TYPES.join(", ")}`),

  ...seatLayoutBody,
  amenitiesBody,
];

export const updateBusValidator = [
  busIdParam,

  body("busNumber")
    .optional()
    .isLength({ min: 2, max: 20 })
    .withMessage("Bus number must be between 2 and 20 characters")
    .trim(),

  body("busType")
    .optional()
    .isIn(BUS_TYPES)
    .withMessage(`Bus type must be one of: ${BUS_TYPES.join(", ")}`),

  body("seatLayout.pattern")
    .optional()
    .isIn(SEAT_PATTERNS)
    .withMessage(`Seat pattern must be one of: ${SEAT_PATTERNS.join(", ")}`),

  body("seatLayout.rows")
    .optional()
    .isInt({ min: 1, max: MAX_ROWS })
    .withMessage(`Rows must be between 1 and ${MAX_ROWS}`)
    .toInt(),

  body("seatLayout.lastRowSeats")
    .optional({ values: "null" })
    .isInt({ min: 1, max: 6 })
    .withMessage("Back row seats must be between 1 and 6")
    .toInt(),

  body("amenities")
    .optional()
    .isArray()
    .withMessage("Amenities must be a list"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be true or false")
    .toBoolean(),
];

// GET /api/buses -- public list
export const listBusesValidator = [
  query("search").optional().trim(),
  query("busType")
    .optional()
    .isIn(BUS_TYPES)
    .withMessage(`Bus type must be one of: ${BUS_TYPES.join(", ")}`),
  query("sort")
    .optional()
    .isIn(["newest", "oldest", "seats_asc", "seats_desc"])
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

// DELETE /api/buses/:id/images/:imageName
export const busImageDeleteValidator = [
  busIdParam,
  param("imageName")
    .matches(/^[a-z0-9.\-]+$/i)
    .withMessage("Invalid image name")
    // Belt and braces against path traversal -- the controller also checks
    // the filename is one this bus actually owns.
    .not()
    .contains("..")
    .withMessage("Invalid image name"),
];
