import { createHash } from "node:crypto";

import { prisma } from "../config/database.js";

import type {
  EmailDeliveryResult,
} from "../services/emailService.js";

/* ====================================================== */
/* IDEMPOTENCY KEY                                        */
/* ====================================================== */

export function createReportEmailKey(
  leadId: string
): string {
  const hash = createHash("sha256")
    .update(`optimization-report:${leadId}`)
    .digest("hex");

  return `tokenwise-report-${hash}`;
}

/* ====================================================== */
/* CREATE EMAIL DELIVERY                                  */
/* ====================================================== */

export async function createReportEmailDelivery(
  leadId: string
) {
  const lead = await prisma.lead.findUniqueOrThrow({
    where: {
      id: leadId,
    },

    select: {
      id: true,
      email: true,
    },
  });

  const idempotencyKey =
    createReportEmailKey(lead.id);

  return prisma.emailDelivery.upsert({
    where: {
      idempotencyKey,
    },

    create: {
      leadId: lead.id,

      recipient: lead.email,

      type: "OPTIMIZATION_REPORT",

      status: "QUEUED",

      idempotencyKey,

      attemptCount: 0,
    },

    update: {},
  });
}

/* ====================================================== */
/* CLAIM EMAIL DELIVERY                                   */
/* ====================================================== */

export async function claimEmailDelivery(
  deliveryId: string
): Promise<boolean> {
  const result =
    await prisma.emailDelivery.updateMany({
      where: {
        id: deliveryId,

        status: "QUEUED",

        attemptCount: 0,
      },

      data: {
        attemptCount: {
          increment: 1,
        },
      },
    });

  return result.count === 1;
}

/* ====================================================== */
/* UPDATE DELIVERY RESULT                                 */
/* ====================================================== */

export async function completeEmailDelivery(
  deliveryId: string,
  result: EmailDeliveryResult
): Promise<boolean> {
  const sent =
    result.status === "sent" &&
    Boolean(result.providerMessageId);

  const updated =
    await prisma.emailDelivery.updateMany({
      where: {
        id: deliveryId,

        status: "QUEUED",

        attemptCount: 1,
      },

      data: {
        status: sent ? "SENT" : "FAILED",

        providerMessageId: sent
          ? result.providerMessageId
          : null,

        errorCode: sent
          ? null
          : result.errorCode ?? "EMAIL_FAILED",

        sentAt: sent ? new Date() : null,

        failedAt: sent ? null : new Date(),
      },
    });

  return updated.count === 1;
}

/* ====================================================== */
/* FIND EMAIL DELIVERY                                    */
/* ====================================================== */

export async function findEmailDelivery(
  deliveryId: string
) {
  return prisma.emailDelivery.findUnique({
    where: {
      id: deliveryId,
    },
  });
}

/* ====================================================== */
/* FIND REPORT EMAIL                                      */
/* ====================================================== */

export async function findReportEmailDelivery(
  leadId: string
) {
  return prisma.emailDelivery.findUnique({
    where: {
      idempotencyKey:
        createReportEmailKey(leadId),
    },
  });
}