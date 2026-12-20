import type { RequestHandler } from "express";

import { env } from "../config/env.js";
import { requestLimiter } from "../config/requestProtection.js";
import { rateLimit } from "./optimizerRateLimit.js";

/* ====================================================== */
/* GLOBAL API RATE LIMIT                                   */
/* ====================================================== */

const limiter = rateLimit(
  requestLimiter,
  "global-api",
  Math.min(env.RATE_LIMIT_MAX_REQUESTS, 60),
  Math.max(env.RATE_LIMIT_WINDOW_SECONDS, 60)
);

export const globalRateLimit: RequestHandler = (
  req,
  res,
  next
) => {
  // Allow CORS preflight requests.
  if (req.method === "OPTIONS") {
    next();
    return;
  }

  // Preserve lightweight infrastructure health checks.
  if (
    req.method === "GET" &&
    req.path === "/health"
  ) {
    next();
    return;
  }

  return limiter(req, res, next);
};

export default globalRateLimit;