import { env } from "../config/env.js";
import { getResendClient } from "../config/resend.js";
import { assertTestRecipient, reserveEmailQuota } from "./emailProtection.js";
import { beginSubscription, confirmSubscription, unsubscribeByToken } from "../repositories/subscriptionRepository.js";
import { claimEmailDelivery, completeEmailDelivery } from "../repositories/emailRepository.js";
import { createConfirmationToken, hashToken, deriveUnsubscribeToken } from "../utils/subscriptionTokens.js";
import { pricingConfirmationEmail } from "../templates/pricingConfirmationEmail.js";
import { AppError } from "../utils/AppError.js";
import type { EmailDeliveryResult } from "./emailService.js";
import type { PricingSubscriptionResponse, PricingConfirmationResponse } from "../types/lead.js";

const accepted = (): PricingSubscriptionResponse => ({
  success: true,
  message: "If confirmation is needed, check your inbox for a confirmation link.",
});

function secret(): string {
  if (!env.SESSION_SECRET) throw AppError.serviceUnavailable("Subscription tokens are not configured.");
  return env.SESSION_SECRET;
}

function actionUrl(action: "confirm" | "unsubscribe", token: string): string {
  const url = new URL("/pricing-updates/" + action, env.CLIENT_URL);
  if (url.protocol !== "https:" && url.protocol !== "http:") throw AppError.internal();
  // Fragment remains in the browser; frontend sends it only in a POST body.
  url.hash = "token=" + token;
  return url.toString();
}

// Used by future pricing alert emails, which must include this link.
export function pricingUnsubscribeUrl(subscription: { id: string; consentedAt: Date | null; unsubscribeTokenHash: string | null }): string {
  if (!subscription.consentedAt || !subscription.unsubscribeTokenHash) throw AppError.internal("Subscription is not confirmed.");
  const token = deriveUnsubscribeToken(subscription.id, subscription.consentedAt, secret());
  if (hashToken(token) !== subscription.unsubscribeTokenHash) {
    throw AppError.serviceUnavailable("Subscription token requires migration.");
  }
  return actionUrl("unsubscribe", token);
}

export async function requestPricingSubscription(email: string): Promise<PricingSubscriptionResponse> {
  const normalized = email.trim().toLowerCase();
  assertTestRecipient(normalized);
  await reserveEmailQuota(normalized);

  const token = createConfirmationToken();
  const pending = await beginSubscription(normalized, hashToken(token));
  if (!pending) return accepted();
  if (!await claimEmailDelivery(pending.delivery.id)) return accepted();

  let result: EmailDeliveryResult;
  try {
    const template = pricingConfirmationEmail(actionUrl("confirm", token));
    const from = env.EMAIL_FROM;
    if (!from) throw AppError.serviceUnavailable();
    const { data, error } = await getResendClient().emails.send(
      { from, to: [normalized], ...template, ...(env.EMAIL_REPLY_TO ? { replyTo: env.EMAIL_REPLY_TO } : {}) },
      { idempotencyKey: pending.delivery.idempotencyKey }
    );
    result = error || !data?.id
      ? { status: "failed", providerMessageId: null, errorCode: "EMAIL_PROVIDER_ERROR" }
      : { status: "sent", providerMessageId: data.id, errorCode: null };
  } catch {
    result = { status: "failed", providerMessageId: null, errorCode: "EMAIL_REQUEST_FAILED" };
  }
  await completeEmailDelivery(pending.delivery.id, result);
  // Generic response deliberately avoids disclosing whether an address is subscribed.
  return accepted();
}

export async function activatePricingSubscription(token: string): Promise<PricingConfirmationResponse> {
  const unsubscribeToken = await confirmSubscription(token, secret());
  return { success: true, message: "Your TokenWise pricing subscription is active.", unsubscribeToken };
}

export async function cancelPricingSubscription(token: string): Promise<PricingSubscriptionResponse> {
  await unsubscribeByToken(token);
  return { success: true, message: "You have unsubscribed from TokenWise pricing updates." };
}

