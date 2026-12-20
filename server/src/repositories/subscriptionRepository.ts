import { prisma } from "../config/database.js";
import { hashToken, deriveUnsubscribeToken, TOKEN_TTL_MS } from "../utils/subscriptionTokens.js";
import { AppError } from "../utils/AppError.js";

// A unique email and conditional updates ensure only one pending token at a time.
export async function beginSubscription(email: string, tokenHash: string) {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + TOKEN_TTL_MS);
  return prisma.$transaction(async (tx) => {
    const created = await tx.pricingSubscription.createMany({
      data: { email, status: "PENDING", confirmationTokenHash: tokenHash, confirmationExpiresAt: expiresAt },
      skipDuplicates: true,
    });
    if (!created.count) {
      const changed = await tx.pricingSubscription.updateMany({
        where: {
          email,
          OR: [
            { status: "UNSUBSCRIBED" },
            { status: "PENDING", confirmationExpiresAt: { lte: now } },
            { status: "PENDING", confirmationExpiresAt: null },
          ],
        },
        data: {
          status: "PENDING",
          confirmationTokenHash: tokenHash,
          confirmationExpiresAt: expiresAt,
          unsubscribeTokenHash: null,
          consentedAt: null,
          unsubscribedAt: null,
        },
      });
      if (!changed.count) return null;
    }
    const subscription = await tx.pricingSubscription.findUniqueOrThrow({ where: { email } });
    const delivery = await tx.emailDelivery.create({
      data: {
        subscriptionId: subscription.id,
        recipient: email,
        type: "PRICING_SUBSCRIPTION",
        idempotencyKey: "tokenwise-confirm-" + tokenHash,
      },
    });
    return { subscription, delivery };
  });
}

export async function confirmSubscription(token: string, secret: string): Promise<string> {
  const tokenHash = hashToken(token);
  const now = new Date();
  const record = await prisma.pricingSubscription.findFirst({
    where: { status: "PENDING", confirmationTokenHash: tokenHash, confirmationExpiresAt: { gt: now } },
  });
  if (!record) throw AppError.badRequest("Invalid or expired confirmation link.");

  const unsubscribeToken = deriveUnsubscribeToken(record.id, now, secret);
  const result = await prisma.pricingSubscription.updateMany({
    where: {
      id: record.id,
      status: "PENDING",
      confirmationTokenHash: tokenHash,
      confirmationExpiresAt: { gt: new Date() },
    },
    data: {
      status: "ACTIVE",
      consentedAt: now,
      unsubscribedAt: null,
      unsubscribeTokenHash: hashToken(unsubscribeToken),
      confirmationTokenHash: null,
      confirmationExpiresAt: null,
    },
  });
  if (!result.count) throw AppError.badRequest("Invalid or expired confirmation link.");
  return unsubscribeToken;
}

export async function unsubscribeByToken(token: string): Promise<void> {
  const result = await prisma.pricingSubscription.updateMany({
    where: { status: "ACTIVE", unsubscribeTokenHash: hashToken(token) },
    data: { status: "UNSUBSCRIBED", unsubscribedAt: new Date() },
  });
  if (!result.count) {
    // Repeated unsubscribe requests using an already valid link are harmless.
    const previous = await prisma.pricingSubscription.findFirst({
      where: { status: "UNSUBSCRIBED", unsubscribeTokenHash: hashToken(token) },
      select: { id: true },
    });
    if (!previous) throw AppError.badRequest("Invalid unsubscribe link.");
  }
}

