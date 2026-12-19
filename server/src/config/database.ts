import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "../generated/prisma/client.js";

import { env } from "./env.js";
import { logger } from "./logger.js";

/* ====================================================== */
/* DATABASE CONFIGURATION                                 */
/* ====================================================== */

const connectionString = env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is missing from the environment configuration."
  );
}

/* ====================================================== */
/* PRISMA CLIENT FACTORY                                  */
/* ====================================================== */

const createPrismaClient = (): PrismaClient => {
  const adapter = new PrismaNeon({
    connectionString,
  });

  return new PrismaClient({
    adapter,

    log:
      env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });
};

/* ====================================================== */
/* GLOBAL PRISMA INSTANCE                                 */
/* ====================================================== */

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  createPrismaClient();

if (env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/* ====================================================== */
/* CONNECT DATABASE                                       */
/* ====================================================== */

export const connectDatabase =
  async (): Promise<void> => {
    try {
      await prisma.$connect();

      await prisma.$queryRaw`SELECT 1`;

      logger.info(
        {
          provider: "Neon PostgreSQL",
          orm: "Prisma",
        },
        "Database connected successfully"
      );
    } catch (error) {
      logger.error(
        {
          errorName:
            error instanceof Error
              ? error.name
              : "UnknownError",
        },
        "Database connection failed"
      );

      throw error;
    }
  };

/* ====================================================== */
/* DATABASE HEALTH CHECK                                  */
/* ====================================================== */

export const checkDatabaseHealth =
  async (): Promise<boolean> => {
    try {
      await prisma.$queryRaw`SELECT 1`;

      return true;
    } catch {
      return false;
    }
  };

/* ====================================================== */
/* DISCONNECT DATABASE                                    */
/* ====================================================== */

export const disconnectDatabase =
  async (): Promise<void> => {
    try {
      await prisma.$disconnect();

      logger.info(
        "Database disconnected successfully"
      );
    } catch (error) {
      logger.error(
        {
          errorName:
            error instanceof Error
              ? error.name
              : "UnknownError",
        },
        "Database disconnection failed"
      );

      throw error;
    }
  };

export default prisma;