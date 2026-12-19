import { createServer } from "node:http";

import app from "./app.js";

import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

import {
  connectDatabase,
  disconnectDatabase,
} from "./config/database.js";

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
║          Express + Prisma + Neon PostgreSQL      ║
║                                                  ║
╚══════════════════════════════════════════════════╝
  `);
};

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

  const cleanup = async (
    error?: Error
  ): Promise<void> => {
    try {
      await disconnectDatabase();

      if (error) {
        throw error;
      }

      clearTimeout(forceShutdown);

      logger.info(
        "TokenWise server stopped successfully"
      );

      process.exit(exitCode);
    } catch (shutdownError) {
      clearTimeout(forceShutdown);

      logger.error(
        {
          errorName:
            shutdownError instanceof Error
              ? shutdownError.name
              : "UnknownError",
        },
        "Server shutdown failed"
      );

      process.exit(1);
    }
  };

  if (!server.listening) {
    void cleanup();
    return;
  }

  server.close((error) => {
    void cleanup(error);
  });
};

/* ====================================================== */
/* SERVER ERROR HANDLING                                  */
/* ====================================================== */

server.on(
  "error",
  (error: NodeJS.ErrnoException) => {
    logger.fatal(
      {
        code: error.code,
        errorName: error.name,
      },
      "TokenWise HTTP server error"
    );

    shutdown("serverError", 1);
  }
);

/* ====================================================== */
/* START SERVER                                           */
/* ====================================================== */

const startServer = async (): Promise<void> => {
  try {
    /* Connect Neon PostgreSQL */

    await connectDatabase();

    if (isShuttingDown) {
      return;
    }

    /* Start HTTP Server */

    server.listen(
      env.PORT,
      "0.0.0.0",
      () => {
        printStartupBanner();

        logger.info(
          {
            port: env.PORT,

            environment: env.NODE_ENV,

            version: env.APP_VERSION,

            serverUrl: env.SERVER_URL,

            clientUrl: env.CLIENT_URL,

            database: "Neon PostgreSQL",

            orm: "Prisma",

            healthEndpoint:
              `${env.SERVER_URL}/api/health`,
          },
          "TokenWise backend started successfully"
        );
      }
    );
  } catch (error) {
    logger.fatal(
      {
        errorName:
          error instanceof Error
            ? error.name
            : "UnknownError",
      },
      "TokenWise startup failed"
    );

    shutdown("startupFailure", 1);
  }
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

process.on(
  "unhandledRejection",
  (reason) => {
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
  }
);

/* ====================================================== */
/* UNCAUGHT EXCEPTIONS                                    */
/* ====================================================== */

process.on(
  "uncaughtException",
  (error) => {
    logger.fatal(
      {
        errorName: error.name,
      },
      "Uncaught exception"
    );

    shutdown("uncaughtException", 1);
  }
);

/* ====================================================== */
/* INITIALIZE TOKENWISE SERVER                            */
/* ====================================================== */

void startServer();