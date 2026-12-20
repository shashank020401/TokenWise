import {
  findOwnedReport,
  saveLead,
} from "../repositories/leadRepository.js";

import {
  createReportEmailDelivery,
  claimEmailDelivery,
  completeEmailDelivery,
  findEmailDelivery,
} from "../repositories/emailRepository.js";

import {
  sendOptimizationReportEmail,
  type EmailDeliveryResult,
} from "./emailService.js";

import {
  isEmailConfigured,
} from "../config/resend.js";

import { AppError } from "../utils/AppError.js";
import { assertTestRecipient, reserveEmailQuota } from "./emailProtection.js";

import type {
  ValidatedLeadCapture,
} from "../schemas/leadSchema.js";

import type {
  LeadCaptureResponse,
} from "../types/lead.js";

/* ====================================================== */
/* DELIVERY RESPONSE                                      */
/* ====================================================== */

function deliveryResponse(
  status: string
): LeadCaptureResponse {
  switch (status) {
    case "SENT":
    case "DELIVERED":
      return {
        success: true,
        message:
          "Your details have been saved and your report email has been accepted for delivery.",
        emailStatus: "sent",
      };

    case "FAILED":
    case "BOUNCED":
      return {
        success: true,
        message:
          "Your details have been saved, but email delivery was unsuccessful.",
        emailStatus: "failed",
      };

    default:
      return {
        success: true,
        message:
          "Your details have been saved. Email delivery is pending or unconfirmed.",
        emailStatus: "queued",
      };
  }
}

/* ====================================================== */
/* CAPTURE LEAD                                           */
/* ====================================================== */

export async function captureLead(
  input: ValidatedLeadCapture,
  sessionId: string
): Promise<LeadCaptureResponse> {
  const report = await findOwnedReport(
    input.reportId,
    sessionId
  );

  if (!report) {
    throw AppError.notFound(
      "Optimization report not found."
    );
  }

  // Test mode: restrict all report delivery to an explicitly configured inbox.
  assertTestRecipient(input.email);
  await reserveEmailQuota(input.email);

  /* Save validated customer details */

  const lead = await saveLead({
    reportId: input.reportId,

    email: input.email,

    pricingUpdatesConsent:
      input.pricingUpdatesConsent,

    sessionId,

    ...(input.company
      ? { company: input.company }
      : {}),

    ...(input.role
      ? { role: input.role }
      : {}),

    ...(input.monthlySpendBand
      ? {
          monthlySpendBand:
            input.monthlySpendBand,
        }
      : {}),
  });

  /* Create persistent email record */

  const delivery =
    await createReportEmailDelivery(lead.id);

  /* Prevent duplicate delivery */

  if (delivery.status !== "QUEUED") {
    return deliveryResponse(delivery.status);
  }

  /* Do not claim delivery without configuration */

  if (!isEmailConfigured()) {
    return {
      success: true,

      message:
        "Your details have been saved. Email delivery is currently unavailable.",

      emailStatus: "queued",
    };
  }

  /* Atomic delivery claim */

  const claimed = await claimEmailDelivery(
    delivery.id
  );

  if (!claimed) {
    const existing = await findEmailDelivery(
      delivery.id
    );

    return deliveryResponse(
      existing?.status ?? "QUEUED"
    );
  }

  /* Use trusted database financial values */

  let result: EmailDeliveryResult;

  try {
    result =
      await sendOptimizationReportEmail({
        email: lead.email,

        idempotencyKey:
          delivery.idempotencyKey,

        report: {
          currentMonthlyCost: Number(
            report.currentMonthlyCost
          ),

          optimizedMonthlyCost: Number(
            report.optimizedMonthlyCost
          ),

          monthlySavings: Number(
            report.monthlySavings
          ),

          annualSavings: Number(
            report.annualSavings
          ),

          savingsPercentage: Number(
            report.savingsPercentage
          ),

          totalWorkloads:
            report.totalWorkloads,
        },
      });
  } catch {
    result = {
      status: "failed",
      providerMessageId: null,
      errorCode: "EMAIL_SERVICE_ERROR",
    };
  }

  /* Persist provider result */

  await completeEmailDelivery(
    delivery.id,
    result
  );

  const completed = await findEmailDelivery(
    delivery.id
  );

  if (!completed) {
    throw AppError.internal(
      "Email delivery record is unavailable."
    );
  }

  return deliveryResponse(completed.status);
}