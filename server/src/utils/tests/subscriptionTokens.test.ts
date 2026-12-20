import { describe, expect, it } from "vitest";
import { createConfirmationToken, hashToken, deriveUnsubscribeToken } from "../subscriptionTokens.js";

describe("subscription tokens", () => {
  it("creates distinct 64-character tokens", () => {
    const token = createConfirmationToken();
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(createConfirmationToken()).not.toBe(token);
    expect(hashToken(token)).not.toBe(token);
  });
  it("derives stable tokens per activation and changes them on resubscription", () => {
    const s = "a".repeat(32);
    const a = new Date("2026-01-01T00:00:00Z");
    const b = new Date("2026-01-02T00:00:00Z");
    expect(deriveUnsubscribeToken("id", a, s)).toBe(deriveUnsubscribeToken("id", a, s));
    expect(deriveUnsubscribeToken("id", a, s)).not.toBe(deriveUnsubscribeToken("id", b, s));
    expect(() => deriveUnsubscribeToken("id", a, "")).toThrow();
  });
});
