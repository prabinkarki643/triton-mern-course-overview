// src/routes/dashboardRoutes.ts
// Mounted at /api/dashboard.
import { Router } from "express";
import {
  getOperatorRecentBookings,
  getOperatorRevenue,
  getOperatorStats,
  getUserStats,
} from "../controllers/dashboardController";
import { requireAuth, requireRole } from "../middleware/auth";

const router: Router = Router();

router.get(
  "/operator/stats",
  requireAuth,
  requireRole("operator"),
  getOperatorStats
);

router.get(
  "/operator/recent-bookings",
  requireAuth,
  requireRole("operator"),
  getOperatorRecentBookings
);

router.get(
  "/operator/revenue",
  requireAuth,
  requireRole("operator"),
  getOperatorRevenue
);

// Any logged-in user, including operators looking at their own travel.
router.get("/user/stats", requireAuth, getUserStats);

export default router;
