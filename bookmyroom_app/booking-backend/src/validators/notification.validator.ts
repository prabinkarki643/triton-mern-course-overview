// src/validators/notification.validator.ts
// Same shape as booking.validator.ts: .exists().bail().isX() chains, then
// sanitisers so the controller receives real numbers rather than strings.
import { param, query } from "express-validator";

export const notificationIdValidator = [
  param("id").isMongoId().withMessage("Invalid notification ID format"),
];

// GET /api/notifications
export const listNotificationsValidator = [
  query("unreadOnly")
    .optional()
    .isBoolean()
    .withMessage("unreadOnly must be true or false"),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be 1 or more")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50")
    .toInt(),
];
