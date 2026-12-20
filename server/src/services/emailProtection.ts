import { env, isDevelopment } from "../config/env.js";
import { isEmailConfigured } from "../config/resend.js";
import { requestLimiter } from "../config/requestProtection.js";
import { AppError } from "../utils/AppError.js";

// Explicit local testing allowlist. Do not remove this guard for public
// report delivery until recipient verification and production controls exist.
export function isLocalEmailEnabled(): boolean {
  return isDevelopment && Boolean(
    env.EMAIL_TEST_RECIPIENT && env.SESSION_SECRET && isEmailConfigured()
  );
}

export function assertTestRecipient(email: string): void {
  if (!isLocalEmailEnabled()) {
    throw AppError.serviceUnavailable("Email testing is not configured.");
  }
  if (email.trim().toLowerCase() !== env.EMAIL_TEST_RECIPIENT?.trim().toLowerCase()) {
    throw AppError.forbidden("Only the configured test recipient is allowed.");
  }
}

export async function reserveEmailQuota(email: string): Promise<void> {
  // Same counters for lead reports and subscription confirmation.
  const normalized = email.trim().toLowerCase();
  try {
    const recipient = await requestLimiter.check("email-recipient", normalized, 3, 3600);
    if (!recipient.allowed) throw AppError.tooManyRequests("Email request limit reached.");
    const global = await requestLimiter.check("email-global", "all", 30, 86400);
    if (!global.allowed) throw AppError.tooManyRequests("Daily email request limit reached.");
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw AppError.serviceUnavailable("Email request protection is unavailable.");
  }
}
