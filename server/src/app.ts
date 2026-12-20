import express from "express";

import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import { pinoHttp } from "pino-http";

import { randomUUID } from "node:crypto";
import globalRateLimit from "./middlewares/globalRateLimit.js";

import securityHeaders from "./middlewares/securityHeaders.js";

import {
  validateProductionSecurity,
} from "./config/productionSecurity.js";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

import { env, isDevelopment } from "./config/env.js";

import { logger } from "./config/logger.js";

/* ====================================================== */
/* ROUTES                                                 */
/* ====================================================== */

import apiRoutes from "./routes/index.js";

/* ====================================================== */
/* MIDDLEWARES                                            */
/* ====================================================== */

import notFound from "./middlewares/notFound.js";
import errorHandler from "./middlewares/errorHandler.js";

import { AppError } from "./utils/AppError.js";


/* ====================================================== */
/* CREATE EXPRESS APPLICATION                             */
/* ====================================================== */
validateProductionSecurity();
const app = express();

/* ====================================================== */
/* APPLICATION SETTINGS                                   */
/* ====================================================== */

app.disable("x-powered-by");

app.set("trust proxy", env.TRUST_PROXY);

/* ====================================================== */
/* REQUEST LOGGING                                        */
/* ====================================================== */

app.use(
  pinoHttp({
    logger,

    genReqId: (_req, res) => {
      const requestId = randomUUID();

      res.setHeader("X-Request-ID", requestId);

      return requestId;
    },

    serializers: {
      req: (req) => ({
        id: req.id,
        method: req.method,
      }),

      res: (res) => ({
        statusCode: res.statusCode,
      }),
    },

    autoLogging: {
      ignore: (req) => req.url === "/api/health",
    },
  }),
);

/* ====================================================== */
/* SECURITY HEADERS                                       */
/* ====================================================== */

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "same-origin",
    },

    strictTransportSecurity: isDevelopment ? false : undefined,
  }),
);

/* ====================================================== */
/* CORS CONFIGURATION                                     */
/* ====================================================== */

const allowedOrigins = new Set([
  new URL(env.CLIENT_URL).origin,

  ...(isDevelopment ? ["http://localhost:5173", "http://127.0.0.1:5173"] : []),
]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(AppError.forbidden("Origin is not allowed."));
    },

    credentials: true,

    methods: ["GET", "POST", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],

    exposedHeaders: ["X-Request-ID", "Retry-After"],

    maxAge: 86400,
  }),
);

/* ====================================================== */
/* RESPONSE COMPRESSION                                   */
/* ====================================================== */
/* ====================================================== */
/* GLOBAL API SECURITY                                    */
/* ====================================================== */


app.use("/api", securityHeaders);

app.use("/api", globalRateLimit);
app.use(compression());

/* ====================================================== */
/* REQUEST BODY PARSING                                   */
/* ====================================================== */

app.use(
  express.json({
    limit: env.REQUEST_BODY_LIMIT,
    strict: true,
  }),
);

app.use(
  express.urlencoded({
    extended: false,
    limit: env.REQUEST_BODY_LIMIT,
    parameterLimit: 100,
  }),
);

/* ====================================================== */
/* COOKIE PARSING                                         */
/* ====================================================== */

app.use(cookieParser(env.SESSION_SECRET));

/* ====================================================== */
/* ROOT ENDPOINT                                          */
/* ====================================================== */

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,

    service: "TokenWise Backend",

    tagline: "Spend Less. Build More.",

    version: env.APP_VERSION,

    api: "/api",

    health: "/api/health",
  });
});

/* ====================================================== */
/* API ROUTES                                             */
/* ====================================================== */

app.use("/api", apiRoutes);

/* ====================================================== */
/* ERROR HANDLING                                         */
/* ====================================================== */

app.use(notFound);

app.use(errorHandler);

/* ====================================================== */
/* EXPORT APPLICATION                                     */
/* ====================================================== */

export default app;
