import prisma from "../config/database.js";

import {
  generateSessionToken,
  hashSessionToken,
  SESSION_DURATION_MS,
} from "../utils/sessionToken.js";

export async function createSession() {
  const token = generateSessionToken();

  const session = await prisma.session.create({
    data: {
      tokenHash: hashSessionToken(token),
      expiresAt: new Date(
        Date.now() + SESSION_DURATION_MS
      ),
    },
  });

  return { session, token };
}

export async function findActiveSession(
  token: string
) {
  return prisma.session.findFirst({
    where: {
      tokenHash: hashSessionToken(token),
      expiresAt: {
        gt: new Date(),
      },
    },
  });
}

export async function touchSession(id: string) {
  return prisma.session.update({
    where: { id },
    data: {
      lastSeenAt: new Date(),
    },
  });
}