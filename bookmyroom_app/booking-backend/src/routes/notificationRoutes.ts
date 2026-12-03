// src/routes/notificationRoutes.ts
// Every route is requireAuth -- there is no such thing as a public
// notification. The controller scopes each query to req.user, so no route
// here needs requireRole: owners and guests use exactly the same endpoints.
import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { validateResult } from "../middleware/validate";
import {
  getMyNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from "../controllers/notificationController";
import {
  listNotificationsValidator,
  notificationIdValidator,
} from "../validators/notification.validator";

const router: Router = Router();

router.get(
  "/",
  requireAuth,
  listNotificationsValidator,
  validateResult,
  getMyNotifications
);

// Before /:id/read so "unread-count" is never parsed as an id -- the same
// ordering rule as /my and /owner in bookingRoutes.ts.
router.get("/unread-count", requireAuth, getUnreadCount);

router.post("/read-all", requireAuth, markAllNotificationsRead);

router.patch(
  "/:id/read",
  requireAuth,
  notificationIdValidator,
  validateResult,
  markNotificationRead
);

export default router;
