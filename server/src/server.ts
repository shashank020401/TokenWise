import { createServer } from "node:http";

import app from "./app.js";

import { env } from "./config/env.js";

import { logger } from "./config/logger.js";

/* ====================================================== */
/* SERVER CONFIGURATION                                   */
/* ====================================================== */

const SHUTDOWN_TIMEOUT_MS = 10000;

const server = createServer(app);

let isShuttingDown = false;

/* ====================================================== */
/* HTTP TIMEOUTS                                          */
/* ====================================================== */

server.requestTimeout = 30000;

server.headersTimeout = 15000;

server.keepAliveTimeout = 5000;

/* ====================================================== */
/* STARTUP BANNER                                         */
/* ====================================================== */

const printStartupBanner = (): void => {
  if (env.NODE_ENV !== "development") {
    return;
  }

  console.log(`
╔══════════════════════════════════════════════════╗
║                                                  ║
║              T O K E N W I S E                   ║
║                                                  ║
║             Spend Less. Build More.              ║
║                                                  ║
╚══════════════════════════════════════════════════╝
  `);
};

/* ====================================================== */
/* START SERVER                                           */
/* ====================================================== */

server.listen(env.PORT, "0.0.0.0", () => {
  printStartupBanner();

  logger.info(
    {
      port: env.PORT,
      environment: env.NODE_ENV,
      version: env.APP_VERSION,
      serverUrl: env.SERVER_URL,
      clientUrl: env.CLIENT_URL,
      healthEndpoint: `${env.SERVER_URL}/api/health`,
    },
    "TokenWise backend started successfully"
  );
});

/* ====================================================== */
/* SERVER ERROR                                           */
/* ====================================================== */

server.on("error", (error: NodeJS.ErrnoException) => {
  logger.fatal(
    {
      code: error.code,
      errorName: error.name,
    },
    "Unable to start TokenWise server"
  );

  process.exit(1);
});

/* ====================================================== */
/* GRACEFUL SHUTDOWN                                      */
/* ====================================================== */

const shutdown = (
  signal: string,
  exitCode = 0
): void => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  logger.info(
    { signal },
    "TokenWise shutdown initiated"
  );

  const forceShutdown = setTimeout(() => {
    logger.error(
      "Graceful shutdown timed out"
    );

    server.closeAllConnections();

    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);

  forceShutdown.unref();

  server.close((error) => {
    clearTimeout(forceShutdown);

    if (error) {
      logger.error(
        { errorName: error.name },
        "Server shutdown failed"
      );

      process.exit(1);
    }

    logger.info(
      "TokenWise server stopped successfully"
    );

    process.exit(exitCode);
  });
};

/* ====================================================== */
/* PROCESS SIGNALS                                        */
/* ====================================================== */

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

/* ====================================================== */
/* UNHANDLED PROMISE REJECTIONS                           */
/* ====================================================== */

process.on("unhandledRejection", (reason) => {
  logger.fatal(
    {
      errorName:
        reason instanceof Error
          ? reason.name
          : "UnknownRejection",
    },
    "Unhandled promise rejection"
  );

  shutdown("unhandledRejection", 1);
});

/* ====================================================== */
/* UNCAUGHT EXCEPTIONS                                    */
/* ====================================================== */

process.on("uncaughtException", (error) => {
  logger.fatal(
    {
      errorName: error.name,
    },
    "Uncaught exception"
  );

  shutdown("uncaughtException", 1);
});