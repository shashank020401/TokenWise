import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  createMemoryLimiter,
  createRedisLimiter,
} from "../../src/services/api/requestLimiter.js";

/* ====================================================== */
/* REQUEST PROTECTION TESTS                               */
/* ====================================================== */

describe("Request protection", () => {
  const secret = "tokenwise-security-test-secret";

  it("allows requests within the configured limit", async () => {
    const limiter = createMemoryLimiter(secret);

    const result = await limiter.check(
      "api",
      "127.0.0.1",
      5,
      60
    );

    expect(result.allowed).toBe(true);
  });

  it("blocks requests exceeding the limit", async () => {
    const limiter = createMemoryLimiter(secret);

    for (let i = 0; i < 5; i++) {
      await limiter.check(
        "api",
        "127.0.0.1",
        5,
        60
      );
    }

    const result = await limiter.check(
      "api",
      "127.0.0.1",
      5,
      60
    );

    expect(result.allowed).toBe(false);
    expect(result.retryAfter).toBeGreaterThan(0);
  });

  it("isolates different IP addresses", async () => {
    const limiter = createMemoryLimiter(secret);

    await limiter.check("api", "192.0.2.1", 1, 60);

    const result = await limiter.check(
      "api",
      "192.0.2.2",
      1,
      60
    );

    expect(result.allowed).toBe(true);
  });

  it("isolates different security scopes", async () => {
    const limiter = createMemoryLimiter(secret);

    await limiter.check("ai", "127.0.0.1", 1, 60);

    const result = await limiter.check(
      "email",
      "127.0.0.1",
      1,
      60
    );

    expect(result.allowed).toBe(true);
  });

  it("restores quota after expiration", async () => {
    let now = 0;

    const limiter = createMemoryLimiter(
      secret,
      () => now
    );

    await limiter.check("api", "127.0.0.1", 1, 60);

    now += 60_001;

    const result = await limiter.check(
      "api",
      "127.0.0.1",
      1,
      60
    );

    expect(result.allowed).toBe(true);
  });

  it("rejects new keys when memory capacity is exhausted", async () => {
    const limiter = createMemoryLimiter(
      secret,
      Date.now,
      1
    );

    await limiter.check("api", "192.0.2.1", 5, 60);

    const result = await limiter.check(
      "api",
      "192.0.2.2",
      5,
      60
    );

    expect(result.allowed).toBe(false);
  });

  it("rejects malformed Redis responses", async () => {
    const limiter = createRedisLimiter(
      vi.fn().mockResolvedValue("invalid"),
      secret
    );

    await expect(
      limiter.check("api", "127.0.0.1", 5, 60)
    ).rejects.toThrow();
  });

  it("rejects requests when Redis fails", async () => {
    const limiter = createRedisLimiter(
      vi.fn().mockRejectedValue(
        new Error("Redis unavailable")
      ),
      secret
    );

    await expect(
      limiter.check("api", "127.0.0.1", 5, 60)
    ).rejects.toThrow();
  });

  it("enforces the Redis request deadline", async () => {
    const limiter = createRedisLimiter(
      () => new Promise<unknown>(() => {}),
      secret,
      20
    );

    await expect(
      limiter.check("api", "127.0.0.1", 5, 60)
    ).rejects.toThrow("Rate limiter timeout");
  });

  it("does not expose raw client IPs in Redis keys", async () => {
    const evaluate = vi.fn().mockResolvedValue([1, 0]);

    const limiter = createRedisLimiter(
      evaluate,
      secret
    );

    await limiter.check(
      "api",
      "192.0.2.10",
      5,
      60
    );

    const keys = evaluate.mock.calls[0]?.[1];

    expect(keys).toBeDefined();
    expect(JSON.stringify(keys)).not.toContain(
      "192.0.2.10"
    );
  });
});