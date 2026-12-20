import { createHash, createHmac, randomBytes } from "node:crypto";

export const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
export const createConfirmationToken = (): string =>
  randomBytes(32).toString("hex");

export const hashToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

// Deterministic per confirmed subscription. Never put the secret in a link.
// The activation timestamp changes on resubscription.
export function deriveUnsubscribeToken(
  subscriptionId: string,
  consentedAt: Date,
  secret: string
): string {
  if (secret.length < 32) throw new Error("Missing token secret.");
  return createHmac("sha256", secret)
    .update(JSON.stringify(["tokenwise-unsubscribe-v1", subscriptionId, consentedAt.toISOString()]))
    .digest("hex");
}
