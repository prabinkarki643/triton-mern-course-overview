// src/services/otpService.ts
// Issue and verify six-digit codes.
//
// Four decisions worth understanding:
//   1. crypto.randomInt, not Math.random -- Math.random is predictable and
//      these codes change a password.
//   2. Only the SHA-256 hash is stored. A leaked database is not a list of
//      live reset codes.
//   3. Issuing a new code consumes every earlier one for that purpose, so an
//      old email cannot still be used.
//   4. Codes are single-use and attempt-limited, so they cannot be brute
//      forced -- a million guesses at six digits would otherwise work.
import crypto from "crypto";
import OtpToken, { type OtpPurpose } from "../models/OtpToken";

const OTP_TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const OTP_LENGTH = 6;

export function otpTtlMinutes(): number {
  return OTP_TTL_MINUTES;
}

function generateCode(): string {
  let code = "";
  for (let i = 0; i < OTP_LENGTH; i++) {
    code += crypto.randomInt(0, 10).toString();
  }
  return code;
}

function hashCode(code: string): string {
  return crypto.createHash("sha256").update(code).digest("hex");
}

// Returns the PLAINTEXT code -- the caller emails it and then forgets it.
// It is never recoverable from the database again.
export async function issueOtp(
  userId: string,
  purpose: OtpPurpose
): Promise<string> {
  // Invalidate any code still outstanding for this user + purpose.
  await OtpToken.updateMany(
    { user: userId, purpose, consumedAt: { $exists: false } },
    { $set: { consumedAt: new Date() } }
  );

  const code: string = generateCode();

  await OtpToken.create({
    user: userId,
    purpose,
    tokenHash: hashCode(code),
    expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
    attempts: 0,
  });

  return code;
}

interface VerifyResult {
  ok: boolean;
  reason?: "not_found" | "expired" | "too_many_attempts" | "mismatch";
}

export async function verifyOtp(
  userId: string,
  purpose: OtpPurpose,
  code: string
): Promise<VerifyResult> {
  const token = await OtpToken.findOne({
    user: userId,
    purpose,
    consumedAt: { $exists: false },
  }).sort({ createdAt: -1 });

  if (!token) {
    return { ok: false, reason: "not_found" };
  }

  if (token.expiresAt.getTime() < Date.now()) {
    return { ok: false, reason: "expired" };
  }

  if (token.attempts >= MAX_ATTEMPTS) {
    return { ok: false, reason: "too_many_attempts" };
  }

  if (token.tokenHash !== hashCode(code)) {
    token.attempts += 1;
    await token.save();
    return { ok: false, reason: "mismatch" };
  }

  // Burn it. A correct code works exactly once.
  token.consumedAt = new Date();
  await token.save();

  return { ok: true };
}
