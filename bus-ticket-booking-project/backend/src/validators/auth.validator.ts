// src/validators/auth.validator.ts
// express-validator chains. Each one runs before its controller, with
// validateResult in between to turn failures into a 400.
//
// House style: .exists({ checkFalsy: true }) -> .bail() -> type check ->
// sanitiser. The .bail() stops the chain after the first failure so one
// empty field does not produce four stacked messages.
import { body } from "express-validator";

export const registerValidator = [
  body("name")
    .exists({ checkFalsy: true })
    .withMessage("Name is required")
    .bail()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters")
    .trim(),

  body("email")
    .exists({ checkFalsy: true })
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  body("password")
    .exists({ checkFalsy: true })
    .withMessage("Password is required")
    .bail()
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),

  body("phone")
    .exists({ checkFalsy: true })
    .withMessage("Phone number is required")
    .bail()
    .isLength({ min: 7, max: 20 })
    .withMessage("Please provide a valid phone number")
    .trim(),

  body("role")
    .optional()
    .isIn(["operator", "user"])
    .withMessage("Role must be operator or user"),
];

export const loginValidator = [
  body("email")
    .exists({ checkFalsy: true })
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  body("password")
    .exists({ checkFalsy: true })
    .withMessage("Password is required"),
];

export const forgotPasswordValidator = [
  body("email")
    .exists({ checkFalsy: true })
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),
];

export const resetPasswordValidator = [
  body("email")
    .exists({ checkFalsy: true })
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  body("otp")
    .exists({ checkFalsy: true })
    .withMessage("Verification code is required")
    .bail()
    .matches(/^\d{6}$/)
    .withMessage("Enter the 6-digit code"),

  body("newPassword")
    .exists({ checkFalsy: true })
    .withMessage("New password is required")
    .bail()
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

export const changePasswordValidator = [
  body("currentPassword")
    .exists({ checkFalsy: true })
    .withMessage("Current password is required"),

  body("newPassword")
    .exists({ checkFalsy: true })
    .withMessage("New password is required")
    .bail()
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

export const verifyEmailValidator = [
  body("otp")
    .exists({ checkFalsy: true })
    .withMessage("Verification code is required")
    .bail()
    .matches(/^\d{6}$/)
    .withMessage("Enter the 6-digit code"),
];
