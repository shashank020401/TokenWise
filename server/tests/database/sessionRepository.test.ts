import {
  afterEach,
  describe,
  expect,
  it,
} from "vitest";

import { randomBytes } from "node:crypto";

import prisma from "../../src/config/database.js";

import {
  createSession,
  findActiveSession,
  touchSession,
} from "../../src/repositories/sessionRepository.js";

import {
  hashSessionToken,
  SESSION_DURATION_MS,
} from "../../src/utils/sessionToken.js";

/* ====================================================== */
/* TEST CLEANUP                                           */
/* ====================================================== */

const createdSessionIds: string[] = [];

async function createTestSession() {
  const result = await createSession();

  createdSessionIds.push(result.session.id);

  return result;
}

afterEach(async () => {
  await prisma.session.deleteMany({
    where: {
      id: {
        in: createdSessionIds,
      },
    },
  });

  createdSessionIds.length = 0;
});

/* ====================================================== */
/* SESSION INTEGRATION TESTS                              */
/* ====================================================== */

describe("TokenWise — Anonymous Sessions", () => {
  it("creates a persistent anonymous session", async () => {
    const { session, token } =
      await createTestSession();

    expect(session.id).toBeTruthy();

    expect(token).toMatch(/^[a-f0-9]{64}$/);

    const stored = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(stored).not.toBeNull();
  });

  it("stores only the hashed session token", async () => {
    const { session, token } =
      await createTestSession();

    expect(session.tokenHash).not.toBe(token);

    expect(session.tokenHash).toBe(
      hashSessionToken(token)
    );
  });

  it("creates unique session tokens", async () => {
    const first = await createTestSession();

    const second = await createTestSession();

    expect(first.token).not.toBe(second.token);

    expect(first.session.id).not.toBe(
      second.session.id
    );
  });

  it("creates sessions with the configured lifetime", async () => {
    const before = Date.now();

    const { session } = await createTestSession();

    const after = Date.now();

    expect(
      session.expiresAt.getTime()
    ).toBeGreaterThanOrEqual(
      before + SESSION_DURATION_MS
    );

    expect(
      session.expiresAt.getTime()
    ).toBeLessThanOrEqual(
      after + SESSION_DURATION_MS
    );
  });

  it("retrieves an active session", async () => {
    const { session, token } =
      await createTestSession();

    const result =
      await findActiveSession(token);

    expect(result?.id).toBe(session.id);
  });

  it("rejects unknown session tokens", async () => {
    const token =
      randomBytes(32).toString("hex");

    const result =
      await findActiveSession(token);

    expect(result).toBeNull();
  });

  it("rejects expired sessions", async () => {
    const { session, token } =
      await createTestSession();

    await prisma.session.update({
      where: {
        id: session.id,
      },

      data: {
        expiresAt: new Date(
          Date.now() - 60_000
        ),
      },
    });

    expect(
      await findActiveSession(token)
    ).toBeNull();
  });

  it("updates last activity without extending expiry", async () => {
    const { session } =
      await createTestSession();

    await prisma.session.update({
      where: {
        id: session.id,
      },

      data: {
        lastSeenAt: new Date(
          Date.now() - 60_000
        ),
      },
    });

    const updated =
      await touchSession(session.id);

    expect(
      updated.lastSeenAt.getTime()
    ).toBeGreaterThan(
      Date.now() - 60_000
    );

    expect(
      updated.expiresAt.getTime()
    ).toBe(
      session.expiresAt.getTime()
    );
  });
});