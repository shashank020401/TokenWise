import { prisma } from "../config/database.js";

import type {
  CreateLeadInput,
  SpendBand,
} from "../types/lead.js";

import { AppError } from "../utils/AppError.js";

/* ====================================================== */
/* SPEND BAND MAPPING                                     */
/* ====================================================== */

const SPEND_BAND_MAP = {
  "under-50": "UNDER_50",
  "50-250": "FROM_50_TO_250",
  "250-1000": "FROM_250_TO_1000",
  "1000-5000": "FROM_1000_TO_5000",
  "5000-plus": "ABOVE_5000",
} as const satisfies Record<SpendBand, string>;

/* ====================================================== */
/* VERIFY REPORT OWNERSHIP                                */
/* ====================================================== */

export async function findOwnedReport(
  reportId: string,
  sessionId: string
) {
  return prisma.optimizationReport.findFirst({
    where: {
      id: reportId,
      sessionId,

      session: {
        expiresAt: {
          gt: new Date(),
        },
      },
    },

    select: {
      id: true,
      currentMonthlyCost: true,
      optimizedMonthlyCost: true,
      monthlySavings: true,
      annualSavings: true,
      savingsPercentage: true,
      totalWorkloads: true,
      outcome: true,
      createdAt: true,
    },
  });
}

/* ====================================================== */
/* CREATE OR UPDATE LEAD                                  */
/* ====================================================== */

export async function saveLead(
  input: CreateLeadInput
) {
  const email = input.email.trim().toLowerCase();

  return prisma.$transaction(async (tx) => {
    const report =
      await tx.optimizationReport.findFirst({
        where: {
          id: input.reportId,
          sessionId: input.sessionId,

          session: {
            expiresAt: {
              gt: new Date(),
            },
          },
        },

        select: {
          id: true,
        },
      });

    if (!report) {
      throw AppError.notFound(
        "Optimization report not found."
      );
    }

    const spendBand = input.monthlySpendBand
      ? SPEND_BAND_MAP[input.monthlySpendBand]
      : null;

    const consentedAt =
      input.pricingUpdatesConsent
        ? new Date()
        : null;

    return tx.lead.upsert({
      where: {
        reportId_email: {
          reportId: input.reportId,
          email,
        },
      },

      create: {
        reportId: input.reportId,

        email,

        company: input.company ?? null,

        role: input.role ?? null,

        monthlySpendBand: spendBand,

        pricingUpdatesConsent:
          input.pricingUpdatesConsent,

        consentedAt,

        source: "optimization-report",
      },

      update: {
        company: input.company ?? null,

        role: input.role ?? null,

        monthlySpendBand: spendBand,

        pricingUpdatesConsent:
          input.pricingUpdatesConsent,

        consentedAt,
      },
    });
  });
}

/* ====================================================== */
/* FIND OWNED LEAD                                        */
/* ====================================================== */

export async function findOwnedLead(
  leadId: string,
  sessionId: string
) {
  return prisma.lead.findFirst({
    where: {
      id: leadId,

      report: {
        sessionId,

        session: {
          expiresAt: {
            gt: new Date(),
          },
        },
      },
    },
  });
}