import { env } from "../config/env.js";

import { getResendClient, isEmailConfigured } from "../config/resend.js";

import {
  optimizationReportEmail,
  type OptimizationEmailData,
} from "../templates/optimizationReportEmail.js";

import { AppError } from "../utils/AppError.js";

import { assertTestRecipient, normalizeRecipient } from "./emailProtection.js";

export interface SendReportEmailInput {
  email: string;
  idempotencyKey: string;
  report: Omit<OptimizationEmailData, "clientUrl">;
}

export interface EmailDeliveryResult {
  status: "sent" | "failed";
  providerMessageId: string | null;
  errorCode: string | null;
}

export async function sendOptimizationReportEmail(
  input: SendReportEmailInput,
): Promise<EmailDeliveryResult> {
  if (!isEmailConfigured() || !env.EMAIL_FROM) {
    throw AppError.serviceUnavailable(
      "Email delivery is currently unavailable.",
    );
  }
  const recipient = normalizeRecipient(input.email);

  assertTestRecipient(recipient);
  const resend = getResendClient();

  const html = optimizationReportEmail({
    ...input.report,
    clientUrl: env.CLIENT_URL,
  });

  const text = [
    "TokenWise — Optimization Report",
    "",
    `Current monthly cost: $${input.report.currentMonthlyCost.toFixed(2)}`,
    `Optimized monthly cost: $${input.report.optimizedMonthlyCost.toFixed(2)}`,
    `Monthly savings: $${input.report.monthlySavings.toFixed(2)}`,
    `Estimated annual savings: $${input.report.annualSavings.toFixed(2)}`,
    `Cost reduction: ${input.report.savingsPercentage.toFixed(1)}%`,
    `Workloads analyzed: ${input.report.totalWorkloads}`,
    "",
    "Savings are estimates, not guarantees.",
    "",
    `Explore TokenWise: ${new URL("/optimizer", env.CLIENT_URL)}`,
    "",
    "Spend Less. Build More.",
  ].join("\n");

  try {
    const { data, error } = await resend.emails.send(
      {
        from: env.EMAIL_FROM,
        to: [recipient],
        subject: "Your TokenWise Optimization Report",
        html,
        text,

        ...(env.EMAIL_REPLY_TO ? { replyTo: env.EMAIL_REPLY_TO } : {}),
      },
      {
        idempotencyKey: input.idempotencyKey,
      },
    );

    if (error || !data?.id) {
      return {
        status: "failed",
        providerMessageId: null,
        errorCode: "EMAIL_PROVIDER_ERROR",
      };
    }

    return {
      status: "sent",
      providerMessageId: data.id,
      errorCode: null,
    };
  } catch {
    return {
      status: "failed",
      providerMessageId: null,
      errorCode: "EMAIL_REQUEST_FAILED",
    };
  }
}
