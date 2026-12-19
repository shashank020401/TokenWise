import pino from "pino";

import {
  env,
  isDevelopment,
  isTest,
} from "./env.js";

/* ====================================================== */
/* LOGGER CONFIGURATION                                   */
/* ====================================================== */

export const logger = pino({
  name: "tokenwise-server",

  level: isTest
    ? "silent"
    : env.LOG_LEVEL,

  base: {
    service: env.APP_NAME,
    version: env.APP_VERSION,
    environment: env.NODE_ENV,
  },

  timestamp: pino.stdTimeFunctions.isoTime,

  /* Sensitive Information */

  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers.set-cookie",
      "password",
      "apiKey",
      "token",
      "secret",
      "email",
      "DATABASE_URL",
      "DIRECT_URL",
      "GEMINI_API_KEY",
      "RESEND_API_KEY",
      "SESSION_SECRET",
      "UPSTASH_REDIS_REST_TOKEN",
    ],

    censor: "[REDACTED]",
  },

  /* Development Logging */

  ...(isDevelopment
    ? {
        transport: {
          target: "pino-pretty",

          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
            singleLine: true,
          },
        },
      }
    : {}),
});

export default logger;