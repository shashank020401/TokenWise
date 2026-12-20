import type { RequestHandler } from "express";

import { env } from "../config/env.js";

import {
  createSession,
  findActiveSession,
} from "../repositories/sessionRepository.js";

import {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_MS,
  isValidSessionToken,
} from "../utils/sessionToken.js";

import { AppError } from "../utils/AppError.js";

export const requireSameOrigin: RequestHandler = (
  req,
  _res,
  next
) => {
  const origin = req.get("origin");

  if (origin && origin !== new URL(env.CLIENT_URL).origin) {
    return next(
      AppError.forbidden("Invalid request origin.")
    );
  }

  next();
};

export const ensureSession: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];

    if (isValidSessionToken(token)) {
      const session = await findActiveSession(token);

      if (session) {
        req.sessionId = session.id;
        return next();
      }
    }

    const { session, token: newToken } =
      await createSession();

    res.cookie(SESSION_COOKIE_NAME, newToken, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_DURATION_MS,
      path: "/api",
    });

    req.sessionId = session.id;

    next();
  } catch (error) {
    next(error);
  }
};

export const requireSession: RequestHandler = async (
  req,
  res,
  next
) => {
  res.setHeader("Cache-Control", "no-store");

  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];

    if (!isValidSessionToken(token)) {
      throw AppError.unauthorized(
        "Your session is unavailable."
      );
    }

    const session = await findActiveSession(token);

    if (!session) {
      throw AppError.unauthorized(
        "Your session has expired."
      );
    }

    req.sessionId = session.id;

    next();
  } catch (error) {
    next(error);
  }
};