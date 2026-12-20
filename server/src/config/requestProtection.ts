import { randomBytes } from "node:crypto";
import { Redis } from "@upstash/redis";
import { env, isProduction } from "./env.js";
import { createMemoryLimiter, createRedisLimiter, type RequestLimiter } from "../services/api/requestLimiter.js";

// Stable across deployment replicas. Production without shared storage or secret fails closed.
function configureProtection(): RequestLimiter {
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  const secret = env.SESSION_SECRET;
  if (url && token && secret) {
    const redis = new Redis({ url, token, retry: { retries: 0 } });
    return createRedisLimiter((script, keys, args) => redis.eval(script, keys, args), secret);
  }
  if (isProduction || url || token) {
    return { async check() { throw new Error("Shared rate limiter is not configured."); } };
  }
  // Local development only. No cross-process guarantee.
  return createMemoryLimiter(secret ?? randomBytes(32).toString("hex"));
}
export const requestLimiter = configureProtection();
