// src/controllers/authController.ts
// Register, log in, and the four OTP flows.
//
// Response shapes, consistently:
//   register / login -> { data: { user, token } }
//   me               -> { data: user }
//   the OTP five     -> { message } at the top level, no envelope
//   errors           -> { message }, plus errors[] from validateResult
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import User, { type IUser, type UserRole } from "../models/User";
import { issueOtp, otpTtlMinutes, verifyOtp } from "../services/otpService";
import { otpEmail, sendMail } from "../services/mailService";

const JWT_SECRET: string = process.env.JWT_SECRET || "fallback-secret";
const JWT_OPTIONS: SignOptions = { expiresIn: "7d" };

interface TokenPayload {
  userId: string;
  role: UserRole;
}

const generateToken = (user: IUser): string => {
  const payload: TokenPayload = {
    userId: (user._id as { toString(): string }).toString(),
    role: user.role,
  };
  return jwt.sign(payload, JWT_SECRET, JWT_OPTIONS);
};

// Strip the password (and any future sensitive fields) before sending
// the user back to the client.
const toPublicUser = (user: IUser) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  emailVerified: user.emailVerified,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// Every failure that is not "too many attempts" collapses to the same
// message, so an attacker cannot tell "no such user" from "wrong code".
const VERIFY_ERRORS: Record<string, string> = {
  not_found: "Invalid or expired code",
  expired: "Invalid or expired code",
  too_many_attempts: "Too many attempts. Request a new code and try again.",
  mismatch: "Invalid or expired code",
};

// POST /api/auth/register
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, phone, role } = req.body;

    const existingUser: IUser | null = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ message: "A user with this email already exists" });
      return;
    }

    const saltRounds: number = 10;
    const hashedPassword: string = await bcrypt.hash(password, saltRounds);

    const user: IUser = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: role || "user",
    });

    const token: string = generateToken(user);

    res.status(201).json({
      data: {
        user: toPublicUser(user),
        token,
      },
    });
  } catch (error: unknown) {
    console.error("register error:", error);
    res.status(500).json({ message: "Failed to register user" });
  }
};

// POST /api/auth/login
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // password has select: false on the schema, so ask for it explicitly.
    const user: IUser | null = await User.findOne({ email }).select(
      "+password"
    );

    // Same message either way -- never reveal whether an email is registered.
    if (!user) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const passwordMatches: boolean = await bcrypt.compare(
      password,
      user.password
    );
    if (!passwordMatches) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const token: string = generateToken(user);

    res.status(200).json({
      data: {
        user: toPublicUser(user),
        token,
      },
    });
  } catch (error: unknown) {
    console.error("login error:", error);
    res.status(500).json({ message: "Failed to log in" });
  }
};

// GET /api/auth/me
export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const user: IUser | null = await User.findById(req.user!.userId);

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json({ data: toPublicUser(user) });
  } catch (error: unknown) {
    console.error("getMe error:", error);
    res.status(500).json({ message: "Failed to fetch current user" });
  }
};

// POST /api/auth/forgot-password
export const forgotPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  // One message whatever happens. Replying "no such account" would turn this
  // endpoint into a way of discovering who is registered.
  const genericMessage =
    "If an account exists for that email, a code has been sent.";

  try {
    const { email } = req.body;
    const user: IUser | null = await User.findOne({ email });

    if (user) {
      const code: string = await issueOtp(
        (user._id as { toString(): string }).toString(),
        "password_reset"
      );

      const { subject, html } = otpEmail({
        code,
        purpose: "password_reset",
        ttlMinutes: otpTtlMinutes(),
      });

      await sendMail({ to: user.email, subject, html });
    }

    res.status(200).json({ message: genericMessage });
  } catch (error: unknown) {
    console.error("forgotPassword error:", error);
    res.status(500).json({ message: "Failed to send reset code" });
  }
};

// POST /api/auth/reset-password
export const resetPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, otp, newPassword } = req.body;

    const user: IUser | null = await User.findOne({ email });
    if (!user) {
      res.status(400).json({ message: VERIFY_ERRORS.not_found });
      return;
    }

    const result = await verifyOtp(
      (user._id as { toString(): string }).toString(),
      "password_reset",
      otp
    );

    if (!result.ok) {
      res
        .status(400)
        .json({ message: VERIFY_ERRORS[result.reason ?? "mismatch"] });
      return;
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({
      message:
        "Password reset successful. You can now sign in with your new password.",
    });
  } catch (error: unknown) {
    console.error("resetPassword error:", error);
    res.status(500).json({ message: "Failed to reset password" });
  }
};

// POST /api/auth/change-password
export const changePassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user: IUser | null = await User.findById(req.user!.userId).select(
      "+password"
    );
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    const matches: boolean = await bcrypt.compare(
      currentPassword,
      user.password
    );
    if (!matches) {
      res.status(400).json({ message: "Your current password is incorrect" });
      return;
    }

    const sameAsCurrent: boolean = await bcrypt.compare(
      newPassword,
      user.password
    );
    if (sameAsCurrent) {
      res
        .status(400)
        .json({ message: "New password must be different from the current one" });
      return;
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({ message: "Password changed successfully" });
  } catch (error: unknown) {
    console.error("changePassword error:", error);
    res.status(500).json({ message: "Failed to change password" });
  }
};

// POST /api/auth/send-email-verify-otp
export const sendEmailVerifyOtp = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user: IUser | null = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    if (user.emailVerified) {
      res.status(400).json({ message: "Email is already verified" });
      return;
    }

    const code: string = await issueOtp(
      (user._id as { toString(): string }).toString(),
      "email_verify"
    );

    const { subject, html } = otpEmail({
      code,
      purpose: "email_verify",
      ttlMinutes: otpTtlMinutes(),
    });

    await sendMail({ to: user.email, subject, html });

    res.status(200).json({ message: "Verification code sent to your email." });
  } catch (error: unknown) {
    console.error("sendEmailVerifyOtp error:", error);
    res.status(500).json({ message: "Failed to send verification code" });
  }
};

// POST /api/auth/verify-email
export const verifyEmail = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { otp } = req.body;

    const user: IUser | null = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    if (user.emailVerified) {
      res.status(400).json({ message: "Email is already verified" });
      return;
    }

    const result = await verifyOtp(
      (user._id as { toString(): string }).toString(),
      "email_verify",
      otp
    );

    if (!result.ok) {
      res
        .status(400)
        .json({ message: VERIFY_ERRORS[result.reason ?? "mismatch"] });
      return;
    }

    user.emailVerified = true;
    await user.save();

    res.status(200).json({ message: "Email verified successfully" });
  } catch (error: unknown) {
    console.error("verifyEmail error:", error);
    res.status(500).json({ message: "Failed to verify email" });
  }
};
