import { env } from "../config/env.js";

import {
  requestLimiter,
} from "../config/requestProtection.js";

import {
  rateLimit,
} from "./optimizerRateLimit.js";

/* ====================================================== */
/* LEAD RATE LIMIT                                        */
/* ====================================================== */

export const leadRateLimit = rateLimit(
  requestLimiter,

  "lead-capture",

  Math.min(
    env.LEAD_RATE_LIMIT_MAX_REQUESTS,
    5
  ),

  Math.max(
    env.LEAD_RATE_LIMIT_WINDOW_SECONDS,
    3600
  )
);