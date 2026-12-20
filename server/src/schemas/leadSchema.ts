import { z } from "zod";

import { SPEND_BANDS } from "../types/lead.js";

/* ====================================================== */
/* EMAIL VALIDATION                                       */
/* ====================================================== */

export const emailSchema = z
  .string()
  .trim()
  .max(254)
  .email("Please enter a valid email address.")
  .transform((value) => value.toLowerCase());

/* ====================================================== */
/* OPTIONAL TEXT                                          */
/* ====================================================== */

const optionalText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .refine(
      (value) => !/[\u0000-\u001F\u007F]/.test(value),
      "Invalid characters."
    )
    .optional()
    .transform((value) => value || undefined);

/* ====================================================== */
/* LEAD CAPTURE                                           */
/* ====================================================== */

export const leadCaptureSchema = z
  .object({
    reportId: z.uuid("Invalid report ID."),

    email: emailSchema,

    company: optionalText(150),

    role: optionalText(100),

    monthlySpendBand: z
      .enum(SPEND_BANDS)
      .optional(),

    pricingUpdatesConsent: z.boolean(),
  })
  .strict();

/* ====================================================== */
/* PRICING SUBSCRIPTION                                   */
/* ====================================================== */

export const pricingSubscriptionSchema = z
  .object({
    email: emailSchema,

    consent: z.literal(true),
  })
  .strict();

/* ====================================================== */
/* UNSUBSCRIBE                                            */
/* ====================================================== */

export const unsubscribeSchema = z
  .object({
    token: z
      .string()
      .regex(
        /^[a-f0-9]{64}$/,
        "Invalid unsubscribe token."
      ),
  })
  .strict();

/* ====================================================== */
/* RESPONSE                                               */
/* ====================================================== */

export const leadCaptureResponseSchema = z
  .object({
    success: z.boolean(),

    message: z.string(),

    emailStatus: z.enum([
      "queued",
      "sent",
      "failed",
    ]),
  })
  .strict();

/* ====================================================== */
/* INFERRED TYPES                                         */
/* ====================================================== */

export type ValidatedLeadCapture = z.infer<
  typeof leadCaptureSchema
>;

export type ValidatedPricingSubscription = z.infer<
  typeof pricingSubscriptionSchema
>;

export type ValidatedUnsubscribe = z.infer<
  typeof unsubscribeSchema
>;