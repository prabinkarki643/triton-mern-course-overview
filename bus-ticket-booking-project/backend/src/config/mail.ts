// src/config/mail.ts
// The nodemailer transporter, built once and cached.
//
// Lazily, on first send -- not at boot. A missing SMTP variable should break
// the one request that tries to send an email, not stop the whole API from
// starting. Nobody should be unable to browse trips because Mailtrap is
// misconfigured.
import nodemailer, { type Transporter } from "nodemailer";

interface MailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

function readMailConfig(): MailConfig {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USERNAME;
  const pass = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_DEFAULT_FROM;

  if (!host || !user || !pass || !from) {
    throw new Error(
      "Mail is not configured. Set SMTP_HOST, SMTP_USERNAME, SMTP_PASSWORD and SMTP_DEFAULT_FROM in .env"
    );
  }

  return {
    host,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: (process.env.MAIL_SECURE ?? "false").toLowerCase() === "true",
    user,
    pass,
    from,
  };
}

let cached: { transporter: Transporter; from: string } | null = null;

export function getMailer(): { transporter: Transporter; from: string } {
  if (cached) return cached;

  const config = readMailConfig();

  cached = {
    transporter: nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.user, pass: config.pass },
    }),
    from: config.from,
  };

  return cached;
}
