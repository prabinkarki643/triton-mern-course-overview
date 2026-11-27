// src/routes/bookingRoutes.ts
// Mounted at /api/bookings.
//
// Note there is no requireRole here. Whether you may touch a booking depends
// on whether it is YOURS, not on your role -- so the controllers check
// ownership against req.user instead.
import { Router } from "express";
import {
  createBooking,
  getBookingById,
  getBookingTicket,
  getMyBookings,
  getOperatorBookings,
  markBookingPaid,
  updateBookingStatus,
  verifyTicket,
} from "../controllers/bookingController";
import { requireAuth } from "../middleware/auth";
import { validateResult } from "../middleware/validate";
import {
  bookingIdValidator,
  createBookingValidator,
  listBookingsValidator,
  ticketRefValidator,
  updateBookingStatusValidator,
} from "../validators/booking.validator";

const router: Router = Router();

// PUBLIC -- what the ticket's QR code resolves to, so a conductor can check
// a ticket without an account. Declared first so "verify" is never parsed
// as an id.
router.get(
  "/verify/:ticketRef",
  ticketRefValidator,
  validateResult,
  verifyTicket
);

router.post(
  "/",
  requireAuth,
  createBookingValidator,
  validateResult,
  createBooking
);

// These two literals must come BEFORE /:id, or "my" and "operator" are
// parsed as booking ids.
router.get(
  "/my",
  requireAuth,
  listBookingsValidator,
  validateResult,
  getMyBookings
);

router.get(
  "/operator",
  requireAuth,
  listBookingsValidator,
  validateResult,
  getOperatorBookings
);

router.patch(
  "/:id/status",
  requireAuth,
  updateBookingStatusValidator,
  validateResult,
  updateBookingStatus
);

router.patch(
  "/:id/mark-paid",
  requireAuth,
  bookingIdValidator,
  validateResult,
  markBookingPaid
);

router.get(
  "/:id/ticket",
  requireAuth,
  bookingIdValidator,
  validateResult,
  getBookingTicket
);

router.get(
  "/:id",
  requireAuth,
  bookingIdValidator,
  validateResult,
  getBookingById
);

export default router;
