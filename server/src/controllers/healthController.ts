import type {
  Request,
  Response,
} from "express";

import { env } from "../config/env.js";

/* ====================================================== */
/* SERVER HEALTH                                          */
/* ====================================================== */

export const getHealth = (
  _req: Request,
  res: Response
): void => {
  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,

    status: "healthy",

    service: env.APP_NAME,

    version: env.APP_VERSION,

    timestamp: new Date().toISOString(),

    uptime: Math.floor(process.uptime()),
  });
};

/* ====================================================== */
/* API INFORMATION                                        */
/* ====================================================== */

export const getApiInfo = (
  _req: Request,
  res: Response
): void => {
  res.status(200).json({
    success: true,

    name: "TokenWise API",

    tagline: "Spend Less. Build More.",

    version: env.APP_VERSION,

    description:
      "Deterministic LLM cost optimization platform.",

    endpoints: {
      health: "/api/health",
    },
  });
};