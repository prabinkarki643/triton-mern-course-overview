// src/middleware/validate.ts
// Shared middleware -- runs after a validator chain. Returns a 400 with
// structured errors if any rule failed, otherwise calls next().
//
// The shape matters: the frontend's axios interceptor reads
// errors[0].message and promotes it onto error.message, so a validation
// failure shows the user the specific field problem rather than a generic
// "Request failed with status code 400".
import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";

export const validateResult = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((err) => ({
        field: "path" in err ? err.path : "unknown",
        message: err.msg,
      })),
    });
    return;
  }

  next();
};
