// src/routes/authRoutes.ts
// Mounted at /api/auth. Read a route left to right and you have the whole
// story: the path, who may call it, what gets validated, and what runs.
import { Router } from "express";
import {
  changePassword,
  forgotPassword,
  getMe,
  login,
  register,
  resetPassword,
  sendEmailVerifyOtp,
  verifyEmail,
} from "../controllers/authController";
import { requireAuth } from "../middleware/auth";
import { validateResult } from "../middleware/validate";
import {
  changePasswordValidator,
  forgotPasswordValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator,
  verifyEmailValidator,
} from "../validators/auth.validator";

const router: Router = Router();

// Public
router.post("/register", registerValidator, validateResult, register);
router.post("/login", loginValidator, validateResult, login);
router.post(
  "/forgot-password",
  forgotPasswordValidator,
  validateResult,
  forgotPassword
);
router.post(
  "/reset-password",
  resetPasswordValidator,
  validateResult,
  resetPassword
);

// Logged in
router.get("/me", requireAuth, getMe);
router.post(
  "/change-password",
  requireAuth,
  changePasswordValidator,
  validateResult,
  changePassword
);
router.post("/send-email-verify-otp", requireAuth, sendEmailVerifyOtp);
router.post(
  "/verify-email",
  requireAuth,
  verifyEmailValidator,
  validateResult,
  verifyEmail
);

export default router;
