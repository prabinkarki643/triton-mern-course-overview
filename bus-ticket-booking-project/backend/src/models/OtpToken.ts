// src/models/OtpToken.ts
// One-time codes for password reset and email verification.
//
// The code itself is NEVER stored. Only its SHA-256 hash is, exactly as you
// would treat a password -- a leaked database should not hand an attacker a
// list of live reset codes.
import mongoose, { Schema, Document } from "mongoose";

export type OtpPurpose = "password_reset" | "email_verify";

export interface IOtpToken extends Document {
  user: mongoose.Types.ObjectId;
  purpose: OtpPurpose;
  tokenHash: string;
  expiresAt: Date;
  consumedAt?: Date;
  attempts: number;
  createdAt: Date;
  updatedAt: Date;
}

const otpTokenSchema = new Schema<IOtpToken>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: ["password_reset", "email_verify"],
      required: true,
    },
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    consumedAt: { type: Date, default: undefined },
    attempts: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// TTL: MongoDB deletes documents as soon as their own expiresAt is in the past.
otpTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Fast lookup for "any live OTP for this user + purpose?"
otpTokenSchema.index({ user: 1, purpose: 1, consumedAt: 1 });

const OtpToken = mongoose.model<IOtpToken>("OtpToken", otpTokenSchema);
export default OtpToken;
