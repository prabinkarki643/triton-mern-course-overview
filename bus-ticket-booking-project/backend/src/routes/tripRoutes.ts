// src/routes/tripRoutes.ts
// Mounted at /api/trips.
import { Router } from "express";
import {
  createTrip,
  deleteTrip,
  getMyTrips,
  getTripById,
  getTrips,
  updateTrip,
  updateTripStatus,
} from "../controllers/tripController";
import { requireAuth, requireRole } from "../middleware/auth";
import { validateResult } from "../middleware/validate";
import {
  createTripValidator,
  listTripsValidator,
  tripIdValidator,
  updateTripStatusValidator,
  updateTripValidator,
} from "../validators/trip.validator";

const router: Router = Router();

// Public -- this is the search customers use
router.get("/", listTripsValidator, validateResult, getTrips);

// Operator: their own schedule -- must be BEFORE /:id so "my-trips" is not
// parsed as an id.
router.get(
  "/my-trips",
  requireAuth,
  requireRole("operator"),
  listTripsValidator,
  validateResult,
  getMyTrips
);

router.get("/:id", tripIdValidator, validateResult, getTripById);

// Operator only
router.post(
  "/",
  requireAuth,
  requireRole("operator"),
  createTripValidator,
  validateResult,
  createTrip
);

router.put(
  "/:id",
  requireAuth,
  requireRole("operator"),
  updateTripValidator,
  validateResult,
  updateTrip
);

router.patch(
  "/:id/status",
  requireAuth,
  requireRole("operator"),
  updateTripStatusValidator,
  validateResult,
  updateTripStatus
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("operator"),
  tripIdValidator,
  validateResult,
  deleteTrip
);

export default router;
