import { randomBytes, createHash } from "node:crypto";

export const SESSION_COOKIE_NAME = "tokenwise_session";

export const SESSION_DURATION_MS =
  30 * 24 * 60 * 60 * 1000;

export function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

export function isValidSessionToken(
  token: unknown
): token is string {
  return (
    typeof token === "string" &&
    /^[a-f0-9]{64}$/.test(token)
  );
}