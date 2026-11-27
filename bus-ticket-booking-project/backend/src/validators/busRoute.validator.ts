// src/validators/busRoute.validator.ts
import { body, param, query } from "express-validator";

const routeIdParam = param("id")
  .isMongoId()
  .withMessage("Invalid route ID format");

export const routeIdValidator = [routeIdParam];

// DELETE /api/routes/:id/image is by id only -- the route holds a single
// photo, so there is no filename in the URL to validate. This stays for
// symmetry with the bus validators if that ever changes.
export const routeImageValidator = [routeIdParam];

export const createRouteValidator = [
  body("origin")
    .exists({ checkFalsy: true })
    .withMessage("Origin is required")
    .bail()
    .isLength({ min: 2, max: 60 })
    .withMessage("Origin must be between 2 and 60 characters")
    .trim(),

  body("destination")
    .exists({ checkFalsy: true })
    .withMessage("Destination is required")
    .bail()
    .isLength({ min: 2, max: 60 })
    .withMessage("Destination must be between 2 and 60 characters")
    .trim()
    // A route from a place to itself is not a route.
    .custom((value: string, { req }) => {
      const origin = String(req.body?.origin ?? "").trim().toLowerCase();
      if (origin && value.trim().toLowerCase() === origin) {
        throw new Error("Destination must be different from the origin");
      }
      return true;
    }),

  body("distanceKm")
    .exists({ checkFalsy: true })
    .withMessage("Distance is required")
    .bail()
    .isFloat({ min: 1 })
    .withMessage("Distance must be at least 1 km")
    .toFloat(),

  body("durationHours")
    .exists({ checkFalsy: true })
    .withMessage("Duration is required")
    .bail()
    .isFloat({ min: 0.5, max: 72 })
    .withMessage("Duration must be between 0.5 and 72 hours")
    .toFloat(),
];

export const updateRouteValidator = [
  routeIdParam,

  body("origin")
    .optional()
    .isLength({ min: 2, max: 60 })
    .withMessage("Origin must be between 2 and 60 characters")
    .trim(),

  body("destination")
    .optional()
    .isLength({ min: 2, max: 60 })
    .withMessage("Destination must be between 2 and 60 characters")
    .trim(),

  body("distanceKm")
    .optional()
    .isFloat({ min: 1 })
    .withMessage("Distance must be at least 1 km")
    .toFloat(),

  body("durationHours")
    .optional()
    .isFloat({ min: 0.5, max: 72 })
    .withMessage("Duration must be between 0.5 and 72 hours")
    .toFloat(),
];

// GET /api/routes -- public, powers the from/to pickers
export const listRoutesValidator = [
  query("origin").optional().trim(),
  query("destination").optional().trim(),
  query("search").optional().trim(),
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
