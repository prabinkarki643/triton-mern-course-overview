// src/validators/payment.validator.ts
import { body } from "express-validator";

export const initiatePaymentValidator = [
  body("bookingId")
    .exists({ checkFalsy: true })
    .withMessage("Booking is required")
    .bail()
    .isMongoId()
    .withMessage("Valid booking ID required"),
];
