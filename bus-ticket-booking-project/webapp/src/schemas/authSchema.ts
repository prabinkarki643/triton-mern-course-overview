// src/schemas/authSchema.ts
// Zod 4 idioms throughout:
//   * z.string().min(1, "...").pipe(z.email("...")) -- NOT the deprecated
//     z.string().email(). The pipe gives "Email is required" on an empty
//     field and "Enter a valid email" on a malformed one, rather than one
//     message for both.
//   * z.coerce.number() for numeric inputs, because an <input> always hands
//     you a string.
import { z } from "zod";

const email = z
  .string()
  .min(1, "Email is required")
  .pipe(z.email("Please enter a valid email address"));

const password = z.string().min(6, "Password must be at least 6 characters");

const otp = z.string().regex(/^\d{6}$/, "Enter the 6-digit code");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be under 50 characters"),
  email,
  phone: z
    .string()
    .min(7, "Please enter a valid phone number")
    .max(20, "Please enter a valid phone number"),
  password,
  role: z.enum(["operator", "user"], {
    message: "Choose how you will use BookBusTicket",
  }),
});

export type RegisterFormData = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({ email });

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    otp,
    newPassword: password,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  // Cross-field rules need refine -- a single-field rule cannot see another
  // field's value. `path` puts the message on the field the user must fix.
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: password,
    confirmNewPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords do not match",
    path: ["confirmNewPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must be different from the current one",
    path: ["newPassword"],
  });

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

export const verifyEmailSchema = z.object({ otp });

export type VerifyEmailFormData = z.infer<typeof verifyEmailSchema>;
