import type {
  Request,
  Response,
} from "express";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

import { env } from "../config/env.js";

import {
  checkDatabaseHealth,
} from "../config/database.js";

/* ====================================================== */
/* SERVER HEALTH CHECK                                    */
/* ====================================================== */

export const getHealth = async (
  _req: Request,
  res: Response
): Promise<void> => {
  /* Check Database Connectivity */

  const databaseHealthy =
    await checkDatabaseHealth();

  /* Prevent Cached Health Responses */

  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  /* Health Response */

  res
    .status(databaseHealthy ? 200 : 503)
    .json({
      success: databaseHealthy,

      status: databaseHealthy
        ? "healthy"
        : "degraded",

      service: env.APP_NAME,

      version: env.APP_VERSION,

      timestamp: new Date().toISOString(),

      uptime: Math.floor(
        process.uptime()
      ),

      services: {
        api: "operational",

        database: databaseHealthy
          ? "connected"
          : "disconnected",
      },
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
      models: "/api/models",
      intake: "/api/optimizer/intake",
      preview: "/api/optimizer/preview",
    },
  });
};