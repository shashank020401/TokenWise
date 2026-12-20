import { z } from "zod";

import {
  env,
  isDevelopment,
} from "../config/env.js";

import {
  isEmailConfigured,
} from "../config/resend.js";

import {
  requestLimiter,
} from "../config/requestProtection.js";

import type {
  RequestLimiter,
} from "./api/requestLimiter.js";

import { AppError } from "../utils/AppError.js";

/* ====================================================== */
/* EMAIL SECURITY POLICY                                  */
/* ====================================================== */

export const EMAIL_SECURITY_POLICY = Object.freeze({
  recipientMaxRequests: 3,
  recipientWindowSeconds: 3600,

  globalMaxRequests: 30,
  globalWindowSeconds: 86400,

  maxEmailLength: 254,
});

/* ====================================================== */
/* EMAIL VALIDATION                                       */
/* ====================================================== */

const recipientSchema = z
  .string()
  .trim()
  .max(EMAIL_SECURITY_POLICY.maxEmailLength)
  .email()
  .transform((email) => email.toLowerCase());

export function normalizeRecipient(
  email: string
): string {
  const result = recipientSchema.safeParse(email);

  if (!result.success) {
    throw AppError.badRequest(
      "Invalid email address."
    );
  }

  return result.data;
}

/* ====================================================== */
/* SAFE LOCAL EMAIL MODE                                  */
/* ====================================================== */

export function isLocalEmailEnabled(): boolean {
  return (
    isDevelopment &&
    Boolean(
      env.EMAIL_TEST_RECIPIENT &&
      env.SESSION_SECRET &&
      isEmailConfigured()
    )
  );
}

/* ====================================================== */
/* RECIPIENT ALLOWLIST                                    */
/* ====================================================== */

export function assertTestRecipient(
  email: string
): void {
  if (
    !isLocalEmailEnabled() ||
    !env.EMAIL_TEST_RECIPIENT
  ) {
    throw AppError.serviceUnavailable(
      "Email delivery is currently unavailable."
    );
  }

  const recipient = normalizeRecipient(email);

  const allowedRecipient = normalizeRecipient(
    env.EMAIL_TEST_RECIPIENT
  );

  if (recipient !== allowedRecipient) {
    throw AppError.forbidden(
      "Only the configured test recipient is allowed."
    );
  }
}

/* ====================================================== */
/* SHARED EMAIL QUOTA GUARD                               */
/* ====================================================== */

export function createEmailQuotaGuard(
  limiter: RequestLimiter
) {
  return async function reserveQuota(
    email: string
  ): Promise<void> {
    const recipient = normalizeRecipient(email);

    try {
      const recipientDecision = await limiter.check(
        "email-recipient",
        recipient,
        EMAIL_SECURITY_POLICY.recipientMaxRequests,
        EMAIL_SECURITY_POLICY.recipientWindowSeconds
      );

      if (!recipientDecision.allowed) {
        throw AppError.tooManyRequests(
          "Email request limit reached. Try again later."
        );
      }

      const globalDecision = await limiter.check(
        "email-global",
        "all",
        EMAIL_SECURITY_POLICY.globalMaxRequests,
        EMAIL_SECURITY_POLICY.globalWindowSeconds
      );

      if (!globalDecision.allowed) {
        throw AppError.tooManyRequests(
          "Email service capacity reached. Try again later."
        );
      }
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      // Fail closed when shared protection is unavailable.
      throw AppError.serviceUnavailable(
        "Email request protection is temporarily unavailable."
      );
    }
  };
}

/* ====================================================== */
/* PRODUCTION INSTANCE                                    */
/* ====================================================== */

export const reserveEmailQuota =
  createEmailQuotaGuard(requestLimiter);