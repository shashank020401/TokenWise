import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  createEmailQuotaGuard,
  normalizeRecipient,
} from "../emailProtection.js";

import {
  createMemoryLimiter,
} from "../api/requestLimiter.js";

/* ====================================================== */
/* EMAIL SECURITY TESTS                                   */
/* ====================================================== */

describe("Email abuse protection", () => {
  it("normalizes email addresses", () => {
    expect(
      normalizeRecipient("  USER@example.com  ")
    ).toBe("user@example.com");
  });

  it("rejects invalid email addresses", () => {
    expect(() =>
      normalizeRecipient("invalid-email")
    ).toThrow();
  });

  it("rejects email header injection", () => {
    expect(() =>
      normalizeRecipient(
        "user@example.com\r\nBcc: attacker@example.com"
      )
    ).toThrow();
  });

  it("allows three requests per recipient", async () => {
    const limiter = createMemoryLimiter(
      "test-email-security-secret"
    );

    const reserve = createEmailQuotaGuard(limiter);

    for (let index = 0; index < 3; index++) {
      await expect(
        reserve("user@example.com")
      ).resolves.toBeUndefined();
    }

    await expect(
      reserve("user@example.com")
    ).rejects.toMatchObject({
      statusCode: 429,
    });
  });

  it("shares quota across normalized recipients", async () => {
    const limiter = createMemoryLimiter(
      "test-normalization-secret"
    );

    const reserve = createEmailQuotaGuard(limiter);

    await reserve("USER@example.com");
    await reserve("user@example.com");
    await reserve("User@example.com");

    await expect(
      reserve("user@example.com")
    ).rejects.toMatchObject({
      statusCode: 429,
    });
  });

  it("enforces the global email quota", async () => {
    const limiter = createMemoryLimiter(
      "test-global-quota-secret"
    );

    const reserve = createEmailQuotaGuard(limiter);

    for (let index = 0; index < 30; index++) {
      await reserve(`user${index}@example.com`);
    }

    await expect(
      reserve("another@example.com")
    ).rejects.toMatchObject({
      statusCode: 429,
    });
  });

  it("fails closed when rate limiting is unavailable", async () => {
    const reserve = createEmailQuotaGuard({
      check: vi.fn().mockRejectedValue(
        new Error("Redis unavailable")
      ),
    });

    await expect(
      reserve("user@example.com")
    ).rejects.toMatchObject({
      statusCode: 503,
    });
  });

  it("restores recipient quota after expiration", async () => {
    let now = 0;

    const limiter = createMemoryLimiter(
      "test-expiration-secret",
      () => now
    );

    const reserve = createEmailQuotaGuard(limiter);

    await reserve("user@example.com");
    await reserve("user@example.com");
    await reserve("user@example.com");

    now += 3_600_001;

    await expect(
      reserve("user@example.com")
    ).resolves.toBeUndefined();
  });

  it("does not consume global quota when recipient is blocked", async () => {
    const check = vi.fn().mockResolvedValue({
      allowed: false,
      retryAfter: 3600,
    });

    const reserve = createEmailQuotaGuard({
      check,
    });

    await expect(
      reserve("user@example.com")
    ).rejects.toMatchObject({
      statusCode: 429,
    });

    expect(check).toHaveBeenCalledTimes(1);
  });
});