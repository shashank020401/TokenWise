import {
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import request from "supertest";

import type { Express } from "express";

/* ====================================================== */
/* MOCK EXTERNAL SERVICES                                 */
/* ====================================================== */

const { check } = vi.hoisted(() => ({
  check: vi.fn(),
}));

vi.mock("../../src/config/requestProtection.js", () => ({
  requestLimiter: {
    check,
  },
}));

vi.mock("../../src/routes/index.js", async () => {
  const { Router } = await import("express");

  const router = Router();

  router.get("/health", (_req, res) => {
    res.status(200).json({ success: true });
  });

  router.get("/security-test", (_req, res) => {
    res.status(200).json({ success: true });
  });

  router.post("/security-test", (_req, res) => {
    res.status(200).json({ success: true });
  });

  return {
    default: router,
  };
});

/* ====================================================== */
/* HTTP SECURITY TESTS                                    */
/* ====================================================== */

describe("TokenWise HTTP security", () => {
  let app: Express;
  let allowedOrigin: string;

  beforeAll(async () => {
    const { env } = await import(
      "../../src/config/env.js"
    );

    allowedOrigin = new URL(env.CLIENT_URL).origin;

    const module = await import("../../src/app.js");

    app = module.default;
  });

  beforeEach(() => {
    check.mockReset();

    check.mockResolvedValue({
      allowed: true,
      retryAfter: 0,
    });
  });

  it("removes the Express technology header", async () => {
    const response = await request(app)
      .get("/api/security-test");

    expect(response.status).toBe(200);
    expect(
      response.headers["x-powered-by"]
    ).toBeUndefined();
  });

  it("includes security headers", async () => {
    const response = await request(app)
      .get("/api/security-test");

    expect(
      response.headers["x-content-type-options"]
    ).toBe("nosniff");

    expect(
      response.headers["referrer-policy"]
    ).toBe("no-referrer");

    expect(
      response.headers["permissions-policy"]
    ).toContain("camera=()");
  });

  it("disables API response caching by default", async () => {
    const response = await request(app)
      .get("/api/security-test");

    expect(
      response.headers["cache-control"]
    ).toBe("no-store");
  });

  it("generates a request identifier", async () => {
    const response = await request(app)
      .get("/api/security-test");

    expect(
      response.headers["x-request-id"]
    ).toMatch(
      /^[0-9a-f-]{36}$/i
    );
  });

  it("allows the configured frontend origin", async () => {
    const response = await request(app)
      .get("/api/security-test")
      .set("Origin", allowedOrigin);

    expect(response.status).toBe(200);

    expect(
      response.headers["access-control-allow-origin"]
    ).toBe(allowedOrigin);
  });

  it("rejects an unauthorized origin", async () => {
    const response = await request(app)
      .get("/api/security-test")
      .set("Origin", "https://untrusted.example");

    expect(response.status).toBe(403);
  });

  it("returns 429 when quota is exhausted", async () => {
    check.mockResolvedValue({
      allowed: false,
      retryAfter: 30,
    });

    const response = await request(app)
      .get("/api/security-test");

    expect(response.status).toBe(429);

    expect(
      response.headers["retry-after"]
    ).toBe("30");
  });

  it("fails closed when rate limiting is unavailable", async () => {
    check.mockRejectedValue(
      new Error("Storage unavailable")
    );

    const response = await request(app)
      .get("/api/security-test");

    expect(response.status).toBe(503);
  });

  it("rejects malformed JSON", async () => {
    const response = await request(app)
      .post("/api/security-test")
      .set("Content-Type", "application/json")
      .send('{"invalid":');

    expect(response.status).toBe(400);

    expect(response.body.code).toBe(
      "INVALID_JSON"
    );
  });

  it("rejects oversized request bodies", async () => {
    const response = await request(app)
      .post("/api/security-test")
      .send({
        payload: "a".repeat(128 * 1024),
      });

    expect(response.status).toBe(413);

    expect(response.body.code).toBe(
      "PAYLOAD_TOO_LARGE"
    );
  });

  it("allows health checks during limiter outages", async () => {
    check.mockRejectedValue(
      new Error("Redis unavailable")
    );

    const response = await request(app)
      .get("/api/health");

    expect(response.status).toBe(200);
    expect(check).not.toHaveBeenCalled();
  });

  it("does not expose internal storage errors", async () => {
    check.mockRejectedValue(
      new Error("PRIVATE_INTERNAL_ERROR")
    );

    const response = await request(app)
      .get("/api/security-test");

    expect(response.status).toBe(503);

    expect(
      JSON.stringify(response.body)
    ).not.toContain("PRIVATE_INTERNAL_ERROR");
  });
});