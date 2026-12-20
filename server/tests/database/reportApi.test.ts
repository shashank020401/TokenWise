import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";

import request from "supertest";

import { randomUUID } from "node:crypto";

import app from "../../src/app.js";

import prisma from "../../src/config/database.js";

import {
  createSession,
} from "../../src/repositories/sessionRepository.js";

import {
  SESSION_COOKIE_NAME,
} from "../../src/utils/sessionToken.js";

/* ====================================================== */
/* TEST FIXTURES                                          */
/* ====================================================== */

const ORIGIN = "http://localhost:5173";

const PRIVATE_NAME =
  "Confidential Customer Support Project";

const WORKLOAD = {
  name: PRIVATE_NAME,

  provider: "openai",

  modelId: "gpt-6.2-sol",

  taskType: "chat",

  qualityTier: "medium",

  monthlyRequests: 10_000,

  inputTokens: 1000,

  outputTokens: 500,

  repeatedPrefixPercentage: 40,

  batchEligiblePercentage: 30,
};

const SETTINGS = {
  modelSelection: true,

  promptCaching: true,

  batchProcessing: true,

  smartRouting: true,

  committedCapacity: false,
};

const PAYLOAD = {
  workloads: [WORKLOAD],

  settings: SETTINGS,
};

let ownerCookie: string;

let visitorCookie: string;

let ownerSessionId: string;

let visitorSessionId: string;

let reportId: string;

/* ====================================================== */
/* SETUP                                                  */
/* ====================================================== */

beforeAll(async () => {
  const owner = await createSession();

  ownerSessionId = owner.session.id;

  ownerCookie =
    `${SESSION_COOKIE_NAME}=${owner.token}`;

  const visitor = await createSession();

  visitorSessionId = visitor.session.id;

  visitorCookie =
    `${SESSION_COOKIE_NAME}=${visitor.token}`;

  const response = await request(app)
    .post("/api/optimizer/analyze")
    .set("Origin", ORIGIN)
    .set("Cookie", ownerCookie)
    .send(PAYLOAD);

  expect(response.status).toBeGreaterThanOrEqual(200);

  expect(response.status).toBeLessThan(300);

  // Supports a direct response or a data envelope.
  const body =
    response.body.data ?? response.body;

  reportId = body.reportId;

  expect(reportId).toBeTruthy();
});

/* ====================================================== */
/* CLEANUP                                                */
/* ====================================================== */

afterAll(async () => {
  const ids = [
    ownerSessionId,
    visitorSessionId,
  ].filter(
    (id): id is string => Boolean(id)
  );

  await prisma.session.deleteMany({
    where: {
      id: {
        in: ids,
      },
    },
  });
});

/* ====================================================== */
/* REPORT PERSISTENCE                                     */
/* ====================================================== */

describe("TokenWise — Report API", () => {
  it("persists the report and workload results", async () => {
    const stored =
      await prisma.optimizationReport.findUnique({
        where: {
          id: reportId,
        },

        include: {
          workloads: true,
        },
      });

    expect(stored).not.toBeNull();

    expect(stored?.sessionId).toBe(
      ownerSessionId
    );

    expect(stored?.visibility).toBe("PRIVATE");

    expect(stored?.workloads).toHaveLength(1);

    expect(stored?.workloads[0]?.name).toBe(
      PRIVATE_NAME
    );
  });

  it("persists financially consistent totals", async () => {
    const stored =
      await prisma.optimizationReport.findUniqueOrThrow({
        where: {
          id: reportId,
        },
      });

    const current = Number(
      stored.currentMonthlyCost
    );

    const optimized = Number(
      stored.optimizedMonthlyCost
    );

    const savings = Number(
      stored.monthlySavings
    );

    expect(optimized).toBeLessThanOrEqual(
      current
    );

    expect(savings).toBeCloseTo(
      current - optimized,
      6
    );

    expect(
      Number(stored.annualSavings)
    ).toBeCloseTo(
      savings * 12,
      6
    );
  });

  /* ==================================================== */
  /* PRIVATE REPORT SECURITY                              */
  /* ==================================================== */

  it("allows the owner to retrieve a report", async () => {
    const response = await request(app)
      .get(`/api/reports/${reportId}`)
      .set("Cookie", ownerCookie);

    expect(response.status).toBe(200);
  });

  it("rejects access without a session", async () => {
    const response = await request(app)
      .get(`/api/reports/${reportId}`);

    expect(response.status).toBe(401);
  });

  it("rejects access from another session", async () => {
    const response = await request(app)
      .get(`/api/reports/${reportId}`)
      .set("Cookie", visitorCookie);

    expect(response.status).toBe(404);
  });

  it("returns not found for unknown reports", async () => {
    const response = await request(app)
      .get(`/api/reports/${randomUUID()}`)
      .set("Cookie", ownerCookie);

    expect(response.status).toBe(404);
  });

  it("prevents another session from sharing a report", async () => {
    const response = await request(app)
      .post("/api/reports/share")
      .set("Origin", ORIGIN)
      .set("Cookie", visitorCookie)
      .send({
        reportId,
      });

    expect(response.status).toBe(404);
  });

  /* ==================================================== */
  /* REQUEST VALIDATION                                   */
  /* ==================================================== */

  it("rejects invalid workload requests", async () => {
    const response = await request(app)
      .post("/api/optimizer/analyze")
      .set("Origin", ORIGIN)
      .set("Cookie", ownerCookie)
      .send({
        workloads: [
          {
            ...WORKLOAD,
            monthlyRequests: -100,
          },
        ],

        settings: SETTINGS,
      });

    expect(response.status).toBe(400);
  });

  it("rejects empty workload collections", async () => {
    const response = await request(app)
      .post("/api/optimizer/analyze")
      .set("Origin", ORIGIN)
      .set("Cookie", ownerCookie)
      .send({
        workloads: [],

        settings: SETTINGS,
      });

    expect(response.status).toBe(400);
  });

  it("rejects unauthorized origins", async () => {
    const response = await request(app)
      .post("/api/optimizer/analyze")
      .set(
        "Origin",
        "https://untrusted.example"
      )
      .set("Cookie", ownerCookie)
      .send(PAYLOAD);

    expect(response.status).toBe(403);
  });

  /* ==================================================== */
  /* PUBLIC REPORT LIFECYCLE                              */
  /* ==================================================== */

  it("shares, sanitizes and revokes a public report", async () => {
    const share = await request(app)
      .post("/api/reports/share")
      .set("Origin", ORIGIN)
      .set("Cookie", ownerCookie)
      .send({
        reportId,
      });

    expect(share.status).toBeGreaterThanOrEqual(200);

    expect(share.status).toBeLessThan(300);

    const shareBody =
      share.body.data ?? share.body;

    const publicId = shareBody.publicId;

    expect(publicId).toBeTruthy();

    expect(publicId).not.toBe(reportId);

    // Public reports require no anonymous session.
    const publicResponse = await request(app)
      .get(`/api/reports/public/${publicId}`);

    expect(publicResponse.status).toBe(200);

    const publicBody =
      publicResponse.body.data ??
      publicResponse.body;

    const serialized = JSON.stringify(
      publicBody
    );

    // Sensitive workload names must be removed.
    expect(serialized).not.toContain(
      PRIVATE_NAME
    );

    expect(serialized).not.toContain(
      ownerSessionId
    );

    expect(serialized).not.toContain(
      ownerCookie
    );

    expect(serialized).not.toContain(
      reportId
    );

    expect(serialized).not.toContain(
      '"tokenHash"'
    );

    expect(serialized).not.toContain(
      '"email":'
    );

    expect(serialized).not.toContain(
      '"company":'
    );

    // A different session cannot revoke the link.
    const unauthorized = await request(app)
      .post(`/api/reports/${reportId}/revoke`)
      .set("Origin", ORIGIN)
      .set("Cookie", visitorCookie);

    expect(unauthorized.status).toBe(404);

    // Owner revokes the public report.
    const revoked = await request(app)
      .post(`/api/reports/${reportId}/revoke`)
      .set("Origin", ORIGIN)
      .set("Cookie", ownerCookie);

    expect(revoked.status).toBeGreaterThanOrEqual(200);

    expect(revoked.status).toBeLessThan(300);

    const unavailable = await request(app)
      .get(`/api/reports/public/${publicId}`);

    expect(unavailable.status).toBe(404);

    // Revocation must not delete the private report.
    const privateReport = await request(app)
      .get(`/api/reports/${reportId}`)
      .set("Cookie", ownerCookie);

    expect(privateReport.status).toBe(200);
  });
});