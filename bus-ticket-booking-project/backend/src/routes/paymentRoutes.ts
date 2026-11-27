// src/routes/paymentRoutes.ts
// Mounted at /api/payments.
import { Router } from "express";
import {
  esewaFailureCallback,
  esewaSuccessCallback,
  initiateEsewaPayment,
} from "../controllers/paymentController";
import { requireAuth } from "../middleware/auth";
import { validateResult } from "../middleware/validate";
import { initiatePaymentValidator } from "../validators/payment.validator";

const router: Router = Router();

router.post(
  "/initiate",
  requireAuth,
  initiatePaymentValidator,
  validateResult,
  initiateEsewaPayment
);

// No requireAuth on the callbacks: eSewa redirects the BROWSER here, and a
// cross-site redirect carries no Authorization header. The security comes
// from the transaction id being unguessable and from verifying the payment
// with eSewa's own server before trusting it.
router.get("/esewa/callback/success", esewaSuccessCallback);
router.get("/esewa/callback/failure", esewaFailureCallback);

export default router;
